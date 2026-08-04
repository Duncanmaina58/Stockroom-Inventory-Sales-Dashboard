import { Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import mongoose from 'mongoose';
import Sale, { ISaleItem } from '../models/Sale';
import Product from '../models/Product';
import { AppError } from '../middleware/errorHandler';

interface SaleItemInput {
  productId: string;
  quantity: number;
}

const generateInvoiceNumber = async (): Promise<string> => {
  const count = await Sale.countDocuments();
  const year = new Date().getFullYear();
  return `INV-${year}-${String(count + 1).padStart(5, '0')}`;
};

// @desc    Record a new sale and decrement stock atomically
// @route   POST /api/sales
export const createSale = asyncHandler(async (req: Request, res: Response) => {
  const {
    items,
    customerName,
    paymentMethod,
    discount = 0,
    notes,
    soldBy,
  }: {
    items: SaleItemInput[];
    customerName?: string;
    paymentMethod?: ISale_PaymentMethod;
    discount?: number;
    notes?: string;
    soldBy?: string;
  } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    throw new AppError('At least one sale item is required', 422);
  }

  const session = await mongoose.startSession();

  try {
    let saleDoc;

    await session.withTransaction(async () => {
      const saleItems: ISaleItem[] = [];
      let subtotal = 0;
      let totalCost = 0;

      for (const item of items) {
        if (!item.productId || !item.quantity || item.quantity <= 0) {
          throw new AppError('Each item requires a valid productId and a positive quantity', 422);
        }

        const product = await Product.findById(item.productId).session(session);
        if (!product || !product.isActive) {
          throw new AppError(`Product not found: ${item.productId}`, 404);
        }

        if (product.stockQuantity < item.quantity) {
          throw new AppError(
            `Insufficient stock for "${product.name}". Available: ${product.stockQuantity}, requested: ${item.quantity}`,
            409
          );
        }

        product.stockQuantity -= item.quantity;
        await product.save({ session });

        const lineTotal = product.sellingPrice * item.quantity;
        subtotal += lineTotal;
        totalCost += product.costPrice * item.quantity;

        saleItems.push({
          product: product._id,
          productName: product.name,
          sku: product.sku,
          quantity: item.quantity,
          unitPrice: product.sellingPrice,
          unitCost: product.costPrice,
          lineTotal,
        });
      }

      const total = Math.max(subtotal - discount, 0);
      const profit = total - totalCost;
      const invoiceNumber = await generateInvoiceNumber();

      const created = await Sale.create(
        [
          {
            invoiceNumber,
            items: saleItems,
            customerName: customerName || 'Walk-in customer',
            paymentMethod: paymentMethod || 'cash',
            subtotal,
            discount,
            total,
            totalCost,
            profit,
            notes,
            soldBy,
          },
        ],
        { session }
      );

      saleDoc = created[0];
    });

    res.status(201).json({ success: true, data: saleDoc });
  } finally {
    session.endSession();
  }
});

type ISale_PaymentMethod = 'cash' | 'card' | 'mpesa' | 'bank_transfer' | 'other';

// @desc    Get sales history with filters and pagination
// @route   GET /api/sales
export const getSales = asyncHandler(async (req: Request, res: Response) => {
  const page = Math.max(parseInt((req.query.page as string) || '1', 10), 1);
  const limit = Math.min(Math.max(parseInt((req.query.limit as string) || '20', 10), 1), 100);
  const { from, to, search, paymentMethod } = req.query as Record<string, string>;

  const filter: Record<string, unknown> = {};

  if (from || to) {
    const createdAt: Record<string, Date> = {};
    if (from) createdAt.$gte = new Date(from);
    if (to) createdAt.$lte = new Date(to);
    filter.createdAt = createdAt;
  }

  if (paymentMethod) {
    filter.paymentMethod = paymentMethod;
  }

  if (search) {
    filter.$or = [
      { invoiceNumber: { $regex: search, $options: 'i' } },
      { customerName: { $regex: search, $options: 'i' } },
      { 'items.productName': { $regex: search, $options: 'i' } },
    ];
  }

  const total = await Sale.countDocuments(filter);
  const sales = await Sale.find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  res.json({
    success: true,
    data: sales,
    pagination: { total, page, pages: Math.ceil(total / limit) || 1, limit },
  });
});

// @desc    Get a single sale (receipt view)
// @route   GET /api/sales/:id
export const getSaleById = asyncHandler(async (req: Request, res: Response) => {
  const sale = await Sale.findById(req.params.id);
  if (!sale) {
    throw new AppError('Sale not found', 404);
  }
  res.json({ success: true, data: sale });
});

// @desc    Void / refund a sale — restores stock
// @route   DELETE /api/sales/:id
export const voidSale = asyncHandler(async (req: Request, res: Response) => {
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const sale = await Sale.findById(req.params.id).session(session);
      if (!sale) {
        throw new AppError('Sale not found', 404);
      }

      for (const item of sale.items) {
        await Product.findByIdAndUpdate(item.product, { $inc: { stockQuantity: item.quantity } }, { session });
      }

      await Sale.findByIdAndDelete(sale._id).session(session);
    });

    res.json({ success: true, message: 'Sale voided and stock restored' });
  } finally {
    session.endSession();
  }
});

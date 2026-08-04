import { Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import Product from '../models/Product';
import { AppError } from '../middleware/errorHandler';

// @desc    Get all products (search, filter, paginate, sort)
// @route   GET /api/products
export const getProducts = asyncHandler(async (req: Request, res: Response) => {
  const page = Math.max(parseInt((req.query.page as string) || '1', 10), 1);
  const limit = Math.min(Math.max(parseInt((req.query.limit as string) || '20', 10), 1), 100);
  const search = (req.query.search as string) || '';
  const category = (req.query.category as string) || '';
  const stockFilter = (req.query.stockStatus as string) || ''; // low | out | all
  const sortBy = (req.query.sortBy as string) || 'createdAt';
  const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;

  const filter: Record<string, unknown> = { isActive: true };

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { sku: { $regex: search, $options: 'i' } },
      { category: { $regex: search, $options: 'i' } },
    ];
  }

  if (category) {
    filter.category = category;
  }

  if (stockFilter === 'low') {
    filter.$expr = { $and: [{ $lte: ['$stockQuantity', '$lowStockThreshold'] }, { $gt: ['$stockQuantity', 0] }] };
  } else if (stockFilter === 'out') {
    filter.stockQuantity = { $lte: 0 };
  }

  const total = await Product.countDocuments(filter);
  const products = await Product.find(filter)
    .sort({ [sortBy]: sortOrder })
    .skip((page - 1) * limit)
    .limit(limit);

  res.json({
    success: true,
    data: products,
    pagination: {
      total,
      page,
      pages: Math.ceil(total / limit) || 1,
      limit,
    },
  });
});

// @desc    Get a single product
// @route   GET /api/products/:id
export const getProductById = asyncHandler(async (req: Request, res: Response) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError('Product not found', 404);
  }
  res.json({ success: true, data: product });
});

// @desc    Create a product
// @route   POST /api/products
export const createProduct = asyncHandler(async (req: Request, res: Response) => {
  const { name, sku, category, description, costPrice, sellingPrice, stockQuantity, lowStockThreshold, unit, imageUrl } =
    req.body;

  const product = await Product.create({
    name,
    sku,
    category,
    description,
    costPrice,
    sellingPrice,
    stockQuantity,
    lowStockThreshold,
    unit,
    imageUrl,
  });

  res.status(201).json({ success: true, data: product });
});

// @desc    Update a product
// @route   PUT /api/products/:id
export const updateProduct = asyncHandler(async (req: Request, res: Response) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  const allowedFields = [
    'name',
    'sku',
    'category',
    'description',
    'costPrice',
    'sellingPrice',
    'stockQuantity',
    'lowStockThreshold',
    'unit',
    'imageUrl',
    'isActive',
  ] as const;

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      (product as unknown as Record<string, unknown>)[field] = req.body[field];
    }
  });

  const updated = await product.save();
  res.json({ success: true, data: updated });
});

// @desc    Delete (soft-delete) a product
// @route   DELETE /api/products/:id
export const deleteProduct = asyncHandler(async (req: Request, res: Response) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  // Soft delete keeps historical sales records intact and accurate.
  product.isActive = false;
  await product.save();

  res.json({ success: true, message: 'Product deleted', data: { id: product._id } });
});

// @desc    Adjust stock manually (restock / correction)
// @route   PATCH /api/products/:id/stock
export const adjustStock = asyncHandler(async (req: Request, res: Response) => {
  const { adjustment, reason } = req.body as { adjustment: number; reason?: string };

  if (typeof adjustment !== 'number' || adjustment === 0) {
    throw new AppError('A non-zero numeric adjustment is required', 422);
  }

  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  const newQuantity = product.stockQuantity + adjustment;
  if (newQuantity < 0) {
    throw new AppError('Stock adjustment would result in negative inventory', 422);
  }

  product.stockQuantity = newQuantity;
  await product.save();

  res.json({ success: true, data: product, meta: { reason: reason || 'Manual adjustment' } });
});

// @desc    Get distinct categories
// @route   GET /api/products/categories
export const getCategories = asyncHandler(async (_req: Request, res: Response) => {
  const categories = await Product.distinct('category', { isActive: true });
  res.json({ success: true, data: categories.sort() });
});

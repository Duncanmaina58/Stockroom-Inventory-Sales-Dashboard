import { Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import Product from '../models/Product';
import Sale from '../models/Sale';

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const startOfWeek = (d: Date) => {
  const date = startOfDay(d);
  const day = date.getDay();
  date.setDate(date.getDate() - day);
  return date;
};
const startOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);

// @desc    High-level KPI summary for the dashboard header cards
// @route   GET /api/dashboard/summary
export const getSummary = asyncHandler(async (_req: Request, res: Response) => {
  const now = new Date();

  const [productAgg, salesAgg, revenueToday, revenueWeek, revenueMonth] = await Promise.all([
    Product.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: null,
          totalProducts: { $sum: 1 },
          totalStockUnits: { $sum: '$stockQuantity' },
          lowStockCount: {
            $sum: {
              $cond: [{ $and: [{ $lte: ['$stockQuantity', '$lowStockThreshold'] }, { $gt: ['$stockQuantity', 0] }] }, 1, 0],
            },
          },
          outOfStockCount: { $sum: { $cond: [{ $lte: ['$stockQuantity', 0] }, 1, 0] } },
        },
      },
    ]),
    Sale.aggregate([
      {
        $group: {
          _id: null,
          totalSalesCount: { $sum: 1 },
          totalRevenue: { $sum: '$total' },
          totalProfit: { $sum: '$profit' },
        },
      },
    ]),
    Sale.aggregate([
      { $match: { createdAt: { $gte: startOfDay(now) } } },
      { $group: { _id: null, revenue: { $sum: '$total' } } },
    ]),
    Sale.aggregate([
      { $match: { createdAt: { $gte: startOfWeek(now) } } },
      { $group: { _id: null, revenue: { $sum: '$total' } } },
    ]),
    Sale.aggregate([
      { $match: { createdAt: { $gte: startOfMonth(now) } } },
      { $group: { _id: null, revenue: { $sum: '$total' } } },
    ]),
  ]);

  const products = productAgg[0] || { totalProducts: 0, totalStockUnits: 0, lowStockCount: 0, outOfStockCount: 0 };
  const sales = salesAgg[0] || { totalSalesCount: 0, totalRevenue: 0, totalProfit: 0 };

  res.json({
    success: true,
    data: {
      totalProducts: products.totalProducts,
      totalStockUnits: products.totalStockUnits,
      lowStockCount: products.lowStockCount,
      outOfStockCount: products.outOfStockCount,
      totalSalesCount: sales.totalSalesCount,
      totalRevenue: sales.totalRevenue,
      totalProfit: sales.totalProfit,
      revenueToday: revenueToday[0]?.revenue || 0,
      revenueThisWeek: revenueWeek[0]?.revenue || 0,
      revenueThisMonth: revenueMonth[0]?.revenue || 0,
    },
  });
});

// @desc    Daily revenue trend for the last N days (default 14)
// @route   GET /api/dashboard/sales-trend?days=14
export const getSalesTrend = asyncHandler(async (req: Request, res: Response) => {
  const days = Math.min(Math.max(parseInt((req.query.days as string) || '14', 10), 1), 90);
  const since = new Date();
  since.setDate(since.getDate() - (days - 1));
  since.setHours(0, 0, 0, 0);

  const trend = await Sale.aggregate([
    { $match: { createdAt: { $gte: since } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        revenue: { $sum: '$total' },
        profit: { $sum: '$profit' },
        salesCount: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  // Fill in gaps so the chart shows a continuous line, even on zero-sale days.
  const map = new Map(trend.map((t) => [t._id, t]));
  const series = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(since);
    d.setDate(d.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    const entry = map.get(key);
    series.push({
      date: key,
      revenue: entry?.revenue || 0,
      profit: entry?.profit || 0,
      salesCount: entry?.salesCount || 0,
    });
  }

  res.json({ success: true, data: series });
});

// @desc    Product distribution by category (unit count and stock value)
// @route   GET /api/dashboard/product-distribution
export const getProductDistribution = asyncHandler(async (_req: Request, res: Response) => {
  const distribution = await Product.aggregate([
    { $match: { isActive: true } },
    {
      $group: {
        _id: '$category',
        productCount: { $sum: 1 },
        stockUnits: { $sum: '$stockQuantity' },
        stockValue: { $sum: { $multiply: ['$stockQuantity', '$sellingPrice'] } },
      },
    },
    { $sort: { stockValue: -1 } },
  ]);

  res.json({
    success: true,
    data: distribution.map((d) => ({
      category: d._id || 'Uncategorized',
      productCount: d.productCount,
      stockUnits: d.stockUnits,
      stockValue: d.stockValue,
    })),
  });
});

// @desc    Best selling products by quantity/revenue
// @route   GET /api/dashboard/top-products?limit=5
export const getTopProducts = asyncHandler(async (req: Request, res: Response) => {
  const limit = Math.min(Math.max(parseInt((req.query.limit as string) || '5', 10), 1), 20);

  const topProducts = await Sale.aggregate([
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.product',
        productName: { $first: '$items.productName' },
        sku: { $first: '$items.sku' },
        unitsSold: { $sum: '$items.quantity' },
        revenue: { $sum: '$items.lineTotal' },
      },
    },
    { $sort: { revenue: -1 } },
    { $limit: limit },
  ]);

  res.json({ success: true, data: topProducts });
});

// @desc    Low stock / out of stock product list for alerts widget
// @route   GET /api/dashboard/low-stock
export const getLowStockProducts = asyncHandler(async (_req: Request, res: Response) => {
  const products = await Product.find({
    isActive: true,
    $expr: { $lte: ['$stockQuantity', '$lowStockThreshold'] },
  })
    .sort({ stockQuantity: 1 })
    .limit(50);

  res.json({ success: true, data: products });
});

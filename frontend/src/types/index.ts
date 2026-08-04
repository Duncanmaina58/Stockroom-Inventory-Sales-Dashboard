export interface Product {
  _id: string;
  name: string;
  sku: string;
  category: string;
  description?: string;
  costPrice: number;
  sellingPrice: number;
  stockQuantity: number;
  lowStockThreshold: number;
  unit: string;
  imageUrl?: string;
  isActive: boolean;
  isLowStock?: boolean;
  isOutOfStock?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type PaymentMethod = 'cash' | 'card' | 'mpesa' | 'bank_transfer' | 'other';

export interface SaleItem {
  product: string;
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  unitCost: number;
  lineTotal: number;
}

export interface Sale {
  _id: string;
  invoiceNumber: string;
  items: SaleItem[];
  customerName: string;
  paymentMethod: PaymentMethod;
  subtotal: number;
  discount: number;
  total: number;
  totalCost: number;
  profit: number;
  notes?: string;
  soldBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardSummary {
  totalProducts: number;
  totalStockUnits: number;
  lowStockCount: number;
  outOfStockCount: number;
  totalSalesCount: number;
  totalRevenue: number;
  totalProfit: number;
  revenueToday: number;
  revenueThisWeek: number;
  revenueThisMonth: number;
}

export interface SalesTrendPoint {
  date: string;
  revenue: number;
  profit: number;
  salesCount: number;
}

export interface CategoryDistribution {
  category: string;
  productCount: number;
  stockUnits: number;
  stockValue: number;
}

export interface TopProduct {
  _id: string;
  productName: string;
  sku: string;
  unitsSold: number;
  revenue: number;
}

export interface Pagination {
  total: number;
  page: number;
  pages: number;
  limit: number;
}

export interface ApiListResponse<T> {
  success: boolean;
  data: T[];
  pagination?: Pagination;
}

export interface ApiSingleResponse<T> {
  success: boolean;
  data: T;
}

export interface ApiError extends Error {
  statusCode?: number;
}

export interface PaginatedQuery {
  page?: string;
  limit?: string;
  search?: string;
  category?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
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

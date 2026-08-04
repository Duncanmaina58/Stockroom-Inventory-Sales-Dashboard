import axios from 'axios';
import type {
  ApiListResponse,
  ApiSingleResponse,
  CategoryDistribution,
  DashboardSummary,
  Product,
  Sale,
  SalesTrendPoint,
  TopProduct,
} from '../types';

export const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error?.response?.data?.message ||
      (Array.isArray(error?.response?.data?.errors)
        ? error.response.data.errors.map((e: { msg?: string }) => e.msg).join(', ')
        : null) ||
      error.message ||
      'Something went wrong';
    return Promise.reject(new Error(message));
  }
);

// ---------- Products ----------
export interface ProductQuery {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  stockStatus?: 'low' | 'out' | '';
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export const productsApi = {
  list: (params: ProductQuery) => api.get<ApiListResponse<Product>>('/products', { params }),
  get: (id: string) => api.get<ApiSingleResponse<Product>>(`/products/${id}`),
  create: (payload: Partial<Product>) => api.post<ApiSingleResponse<Product>>('/products', payload),
  update: (id: string, payload: Partial<Product>) => api.put<ApiSingleResponse<Product>>(`/products/${id}`, payload),
  remove: (id: string) => api.delete(`/products/${id}`),
  adjustStock: (id: string, adjustment: number, reason?: string) =>
    api.patch<ApiSingleResponse<Product>>(`/products/${id}/stock`, { adjustment, reason }),
  categories: () => api.get<ApiListResponse<string>>('/products/categories'),
};

// ---------- Sales ----------
export interface SaleQuery {
  page?: number;
  limit?: number;
  search?: string;
  from?: string;
  to?: string;
  paymentMethod?: string;
}

export interface CreateSaleItemInput {
  productId: string;
  quantity: number;
}

export interface CreateSalePayload {
  items: CreateSaleItemInput[];
  customerName?: string;
  paymentMethod?: string;
  discount?: number;
  notes?: string;
  soldBy?: string;
}

export const salesApi = {
  list: (params: SaleQuery) => api.get<ApiListResponse<Sale>>('/sales', { params }),
  get: (id: string) => api.get<ApiSingleResponse<Sale>>(`/sales/${id}`),
  create: (payload: CreateSalePayload) => api.post<ApiSingleResponse<Sale>>('/sales', payload),
  void: (id: string) => api.delete(`/sales/${id}`),
};

// ---------- Dashboard ----------
export const dashboardApi = {
  summary: () => api.get<ApiSingleResponse<DashboardSummary>>('/dashboard/summary'),
  salesTrend: (days = 14) => api.get<ApiListResponse<SalesTrendPoint>>('/dashboard/sales-trend', { params: { days } }),
  productDistribution: () => api.get<ApiListResponse<CategoryDistribution>>('/dashboard/product-distribution'),
  topProducts: (limit = 5) => api.get<ApiListResponse<TopProduct>>('/dashboard/top-products', { params: { limit } }),
  lowStock: () => api.get<ApiListResponse<Product>>('/dashboard/low-stock'),
};

// Admin API client functions for Z Shop

export interface AdminStats {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  totalCategories: number;
  totalReviews: number;
  lowStockProducts: number;
  pendingOrders: number;
  ordersByStatus: Record<string, number>;
  revenueByDay: { date: string; revenue: number }[];
  recentOrders: AdminOrder[];
  topProducts: { name: string; sold: number; revenue: number }[];
}

export interface AdminProduct {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDesc: string | null;
  price: number;
  compareAtPrice: number | null;
  images: string;
  categoryId: string;
  category?: { id: string; name: string; slug: string };
  rating: number;
  reviewCount: number;
  stock: number;
  featured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  tags: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  featured: boolean;
  sortOrder: number;
  _count?: { products: number };
}

export interface AdminOrderItem {
  id: string;
  orderId: string;
  productId: string | null;
  productName: string;
  productImage: string;
  price: number;
  quantity: number;
  createdAt: string;
}

export interface AdminOrder {
  id: string;
  orderNumber: string;
  sessionId: string;
  status: string;
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  shippingAddress: string;
  paymentMethod: string;
  paymentStatus: string;
  createdAt: string;
  updatedAt: string;
  items: AdminOrderItem[];
}

export interface AdminReview {
  id: string;
  productId: string;
  rating: number;
  author: string;
  comment: string | null;
  createdAt: string;
  productName?: string;
}

async function adminFetch<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: "Request failed" }));
    throw new Error(err.message || `HTTP ${res.status}`);
  }
  return res.json();
}

// ─── Stats ───────────────────────────────────────────────────────────────────

export function fetchAdminStats(): Promise<{ stats: AdminStats }> {
  return adminFetch("/api/admin/stats");
}

// ─── Products ────────────────────────────────────────────────────────────────

export function fetchAdminProducts(
  params?: {
    search?: string;
    categoryId?: string;
    page?: number;
    limit?: number;
    sort?: string;
  }
): Promise<{ products: AdminProduct[]; total: number; page: number; totalPages: number }> {
  const searchParams = new URLSearchParams();
  if (params?.search) searchParams.set("search", params.search);
  if (params?.categoryId) searchParams.set("categoryId", params.categoryId);
  if (params?.page) searchParams.set("page", String(params.page));
  if (params?.limit) searchParams.set("limit", String(params.limit));
  if (params?.sort) searchParams.set("sort", params.sort);
  const query = searchParams.toString();
  return adminFetch(`/api/admin/products${query ? `?${query}` : ""}`);
}

export function createAdminProduct(data: Record<string, unknown>): Promise<AdminProduct> {
  return adminFetch("/api/admin/products", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateAdminProduct(id: string, data: Record<string, unknown>): Promise<AdminProduct> {
  return adminFetch(`/api/admin/products/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function deleteAdminProduct(id: string): Promise<{ success: boolean }> {
  return adminFetch(`/api/admin/products/${id}`, { method: "DELETE" });
}

// ─── Categories ──────────────────────────────────────────────────────────────

export function fetchAdminCategories(): Promise<{ categories: AdminCategory[] }> {
  return adminFetch("/api/admin/categories");
}

export function createAdminCategory(data: Record<string, unknown>): Promise<AdminCategory> {
  return adminFetch("/api/admin/categories", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateAdminCategory(id: string, data: Record<string, unknown>): Promise<AdminCategory> {
  return adminFetch(`/api/admin/categories/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function deleteAdminCategory(id: string): Promise<{ success: boolean }> {
  return adminFetch(`/api/admin/categories/${id}`, { method: "DELETE" });
}

// ─── Orders ──────────────────────────────────────────────────────────────────

export function fetchAdminOrders(
  params?: {
    status?: string;
    search?: string;
    page?: number;
    limit?: number;
    sort?: string;
  }
): Promise<{ orders: AdminOrder[]; total: number; page: number; totalPages: number }> {
  const searchParams = new URLSearchParams();
  if (params?.status) searchParams.set("status", params.status);
  if (params?.search) searchParams.set("search", params.search);
  if (params?.page) searchParams.set("page", String(params.page));
  if (params?.limit) searchParams.set("limit", String(params.limit));
  if (params?.sort) searchParams.set("sort", params.sort);
  const query = searchParams.toString();
  return adminFetch(`/api/admin/orders${query ? `?${query}` : ""}`);
}

export function updateAdminOrder(
  id: string,
  data: { status: string; paymentStatus?: string }
): Promise<{ order: AdminOrder }> {
  return adminFetch(`/api/admin/orders/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

// ─── Reviews ─────────────────────────────────────────────────────────────────

export function fetchAdminReviews(
  params?: { productId?: string; page?: number; limit?: number }
): Promise<{ reviews: AdminReview[]; total: number; page: number; totalPages: number }> {
  const searchParams = new URLSearchParams();
  if (params?.productId) searchParams.set("productId", params.productId);
  if (params?.page) searchParams.set("page", String(params.page));
  if (params?.limit) searchParams.set("limit", String(params.limit));
  const query = searchParams.toString();
  return adminFetch(`/api/admin/reviews${query ? `?${query}` : ""}`);
}

export function deleteAdminReview(id: string): Promise<{ success: boolean }> {
  return adminFetch(`/api/admin/reviews?id=${encodeURIComponent(id)}`, { method: "DELETE" });
}
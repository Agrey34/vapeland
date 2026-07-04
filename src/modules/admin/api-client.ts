// Admin API client functions for Z Vape

import { useShopStore, type AuthUser } from "@/store/shop-store";
import type {
  AdminStats,
  AdminProduct,
  AdminCategory,
  AdminOrder,
  AdminReview,
  AdminUser,
  AuditLogEntry,
  AiFilledProduct,
} from "./types";

async function adminFetch<T>(url: string, options?: RequestInit): Promise<T> {
  const token = useShopStore.getState().authToken;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options?.headers as Record<string, string>),
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  const res = await fetch(url, {
    headers,
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: "Request failed", code: "UNKNOWN" }));

    // Auto-logout on session expiry or invalid token
    if (res.status === 401 && (err.code === "SESSION_EXPIRED" || err.code === "TOKEN_INVALID" || err.code === "AUTH_REQUIRED")) {
      useShopStore.getState().logout();
      throw new Error("Session expired. Please log in again.");
    }

    throw new Error(err.error || err.message || `HTTP ${res.status}`);
  }
  return res.json();
}

// ─── Auth ────────────────────────────────────────────────────────────────────

export async function loginAdmin(
  email: string,
  password: string
): Promise<{ user: AuthUser; token: string }> {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: "Login failed" }));
    throw new Error(err.message || `HTTP ${res.status}`);
  }
  const data = await res.json();
  // Store token + user in zustand
  const store = useShopStore.getState();
  store.login(data.user, data.token);
  return data;
}

export function logoutAdmin(): Promise<{ success: boolean }> {
  return adminFetch("/api/auth/logout", { method: "POST" });
}

export function fetchCurrentUser(): Promise<{ user: AuthUser }> {
  return adminFetch("/api/auth/me");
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

// ─── AI Product Fill ──────────────────────────────────────────────────────────

export async function aiFillProduct(
  imageBase64: string,
  mimeType: string
): Promise<{ product: AiFilledProduct }> {
  const token = useShopStore.getState().authToken;
  const res = await fetch("/api/admin/ai-fill-product", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ image: imageBase64, mimeType }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "AI fill failed" }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json();
}

// ─── Users ───────────────────────────────────────────────────────────────────

export function fetchAdminUsers(
  params?: { page?: number; limit?: number }
): Promise<{ users: AdminUser[]; total: number; page: number; totalPages: number }> {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.set("page", String(params.page));
  if (params?.limit) searchParams.set("limit", String(params.limit));
  const query = searchParams.toString();
  return adminFetch(`/api/admin/users${query ? `?${query}` : ""}`);
}

export function createAdminUser(data: {
  name: string;
  email: string;
  password: string;
  role: string;
}): Promise<{ user: AdminUser }> {
  return adminFetch("/api/admin/users", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateAdminUser(
  id: string,
  data: { name?: string; email?: string; role?: string; active?: boolean }
): Promise<{ user: AdminUser }> {
  return adminFetch(`/api/admin/users/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function deleteAdminUser(id: string): Promise<{ success: boolean }> {
  return adminFetch(`/api/admin/users/${id}`, { method: "DELETE" });
}

// ─── Audit Logs ───────────────────────────────────────────────────────────

export function fetchAuditLogs(
  params?: {
    entity?: string;
    action?: string;
    userId?: string;
    page?: number;
    limit?: number;
    search?: string;
  }
): Promise<{ logs: AuditLogEntry[]; total: number; page: number; totalPages: number }> {
  const searchParams = new URLSearchParams();
  if (params?.entity) searchParams.set("entity", params.entity);
  if (params?.action) searchParams.set("action", params.action);
  if (params?.userId) searchParams.set("userId", params.userId);
  if (params?.page) searchParams.set("page", String(params.page));
  if (params?.limit) searchParams.set("limit", String(params.limit));
  if (params?.search) searchParams.set("search", params.search);
  const query = searchParams.toString();
  return adminFetch(`/api/admin/audit-logs${query ? `?${query}` : ""}`);
}

// ─── Security Status ─────────────────────────────────────────────────────

export interface SecurityStatus {
  session: {
    timeoutHours: number;
    activeSessions: number;
    expiredSessions: number;
  };
  accounts: {
    totalUsers: number;
    activeUsers: number;
    lockedUsers: number;
    usersWithFailedAttempts: number;
  };
  rateLimiting: {
    maxFailedAttempts: number;
    lockoutDurationMinutes: number;
    recentFailedLogins24h: number;
    recentSuccessfulLogins24h: number;
  };
  audit: {
    totalLogEntries: number;
  };
  infrastructure: {
    database: string;
    rlsEnabled: boolean;
    connectionEncrypted: boolean;
    hostRegion: string;
  };
  headers: Record<string, string | boolean>;
  checkedAt: string;
}

export function fetchSecurityStatus(): Promise<{ security: SecurityStatus }> {
  return adminFetch("/api/admin/security");
}
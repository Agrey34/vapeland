import type {
  Category,
  Product,
  Review,
  CartItem,
  Order,
  ProductsParams,
  CreateOrderPayload,
} from "./types";

async function apiFetch<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    ...options,
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: "Request failed" }));
    throw new Error(error.message || `HTTP ${res.status}`);
  }
  return res.json();
}

export async function fetchCategories(): Promise<Category[]> {
  const res = await apiFetch<{ categories: Category[] }>("/api/categories");
  return res.categories;
}

export async function fetchProducts(params?: ProductsParams): Promise<Product[]> {
  const searchParams = new URLSearchParams();
  if (params?.categoryId) searchParams.set("category", params.categoryId);
  if (params?.search) searchParams.set("search", params.search);
  if (params?.featured !== undefined) searchParams.set("featured", String(params.featured));
  if (params?.bestSeller !== undefined) searchParams.set("bestSeller", String(params.bestSeller));
  if (params?.newArrival !== undefined) searchParams.set("newArrival", String(params.newArrival));
  if (params?.sort) searchParams.set("sort", params.sort);
  if (params?.limit) searchParams.set("limit", String(params.limit));
  if (params?.offset) searchParams.set("offset", String(params.offset));
  const query = searchParams.toString();
  const res = await apiFetch<{ products: Product[] }>(`/api/products${query ? `?${query}` : ""}`);
  return res.products;
}

export async function fetchProduct(id: string): Promise<{ product: Product; reviews: Review[] }> {
  const res = await apiFetch<{ product: Product; reviews: Review[] }>(`/api/products/${id}`);
  return res;
}

export async function fetchCart(sessionId: string): Promise<CartItem[]> {
  const res = await apiFetch<{ items: CartItem[] }>(`/api/cart?sessionId=${sessionId}`);
  return res.items;
}

export async function addToCart(
  sessionId: string,
  productId: string,
  quantity: number
): Promise<CartItem> {
  return apiFetch<CartItem>("/api/cart", {
    method: "POST",
    body: JSON.stringify({ sessionId, productId, quantity }),
  });
}

export async function updateCartItem(id: string, quantity: number): Promise<CartItem> {
  return apiFetch<CartItem>(`/api/cart/${id}`, {
    method: "PUT",
    body: JSON.stringify({ quantity }),
  });
}

export async function removeCartItem(id: string): Promise<{ success: boolean }> {
  return apiFetch<{ success: boolean }>(`/api/cart/${id}`, {
    method: "DELETE",
  });
}

export async function createOrder(payload: CreateOrderPayload): Promise<Order> {
  return apiFetch<Order>("/api/checkout", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchOrders(sessionId: string): Promise<Order[]> {
  const res = await apiFetch<{ orders: Order[] }>(`/api/orders?sessionId=${sessionId}`);
  return res.orders;
}

export async function fetchOrder(id: string): Promise<Order> {
  const res = await apiFetch<{ order: Order }>(`/api/orders/${id}`);
  return res.order;
}

export async function seedDatabase(): Promise<{ success: boolean }> {
  return apiFetch<{ success: boolean }>("/api/seed", { method: "POST" });
}

export interface HomepageData {
  featuredProducts: Product[];
  bestSellers: Product[];
  newArrivals: Product[];
  featuredCategories: Category[];
  categoryProducts: Record<string, Product[]>;
}

export async function fetchHomepage(): Promise<HomepageData> {
  return apiFetch<HomepageData>("/api/homepage");
}
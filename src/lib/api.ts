// API types and functions for Z Shop

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  featured: boolean;
  sortOrder: number;
  _count?: { products: number };
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDesc: string | null;
  price: number;
  compareAtPrice: number | null;
  images: string;
  categoryId: string;
  category?: Category;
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

export interface Review {
  id: string;
  productId: string;
  rating: number;
  author: string;
  comment: string | null;
  createdAt: string;
}

export interface CartItem {
  id: string;
  sessionId: string;
  productId: string;
  quantity: number;
  product?: Product;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string | null;
  product?: Product | null;
  productName: string;
  productImage: string;
  price: number;
  quantity: number;
  createdAt: string;
}

export interface ShippingAddress {
  fullName: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  phone: string;
}

export interface Order {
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
  items: OrderItem[];
}

export interface ProductsParams {
  categoryId?: string;
  search?: string;
  featured?: boolean;
  bestSeller?: boolean;
  newArrival?: boolean;
  sort?: string;
  limit?: number;
  offset?: number;
}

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

export interface CreateOrderPayload {
  sessionId: string;
  shippingAddress: ShippingAddress;
  paymentMethod: string;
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

export async function seedDatabase(): Promise<{ message: string }> {
  return apiFetch<{ message: string }>("/api/seed", { method: "POST" });
}
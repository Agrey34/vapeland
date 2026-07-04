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

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLogEntry {
  id: string;
  userId: string;
  userName: string;
  userRole: string;
  action: string;
  entity: string;
  entityId: string | null;
  details: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
}

export interface AiFilledProduct {
  name: string;
  slug: string;
  shortDesc: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  categoryId: string;
  stock: number;
  tags: string;
  featured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
}
import { create } from "zustand";

export type ViewType =
  | "home"
  | "category"
  | "product"
  | "checkout"
  | "order-confirmation"
  | "orders"
  | "admin";

export type AdminSection =
  | "dashboard"
  | "products"
  | "categories"
  | "orders"
  | "reviews";

interface ShopState {
  currentView: ViewType;
  selectedCategoryId: string | null;
  selectedProductId: string | null;
  searchQuery: string;
  cartOpen: boolean;
  lastOrderId: string | null;
  cartItemCount: number;
  adminSection: AdminSection;

  navigate: (view: ViewType, categoryId?: string, productId?: string) => void;
  setSearchQuery: (query: string) => void;
  openCart: () => void;
  closeCart: () => void;
  setLastOrderId: (id: string) => void;
  setCartItemCount: (count: number) => void;
  goHome: () => void;
  setAdminSection: (section: AdminSection) => void;
  openAdmin: (section?: AdminSection) => void;
  closeAdmin: () => void;
}

export const useShopStore = create<ShopState>((set) => ({
  currentView: "home",
  selectedCategoryId: null,
  selectedProductId: null,
  searchQuery: "",
  cartOpen: false,
  lastOrderId: null,
  cartItemCount: 0,
  adminSection: "dashboard",

  navigate: (view, categoryId, productId) =>
    set({
      currentView: view,
      selectedCategoryId: categoryId ?? null,
      selectedProductId: productId ?? null,
    }),

  setSearchQuery: (query) => set({ searchQuery: query }),

  openCart: () => set({ cartOpen: true }),

  closeCart: () => set({ cartOpen: false }),

  setLastOrderId: (id) => set({ lastOrderId: id }),

  setCartItemCount: (count) => set({ cartItemCount: count }),

  goHome: () =>
    set({
      currentView: "home",
      selectedCategoryId: null,
      selectedProductId: null,
      searchQuery: "",
    }),

  setAdminSection: (section) => set({ adminSection: section }),

  openAdmin: (section = "dashboard") =>
    set({ currentView: "admin", adminSection: section }),

  closeAdmin: () => set({ currentView: "home" }),
}));
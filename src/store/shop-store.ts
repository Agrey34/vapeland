import { create } from "zustand";

export type ViewType =
  | "home"
  | "category"
  | "product"
  | "checkout"
  | "order-confirmation"
  | "orders";

interface ShopState {
  currentView: ViewType;
  selectedCategoryId: string | null;
  selectedProductId: string | null;
  searchQuery: string;
  cartOpen: boolean;
  lastOrderId: string | null;
  cartItemCount: number;

  navigate: (view: ViewType, categoryId?: string, productId?: string) => void;
  setSearchQuery: (query: string) => void;
  openCart: () => void;
  closeCart: () => void;
  setLastOrderId: (id: string) => void;
  setCartItemCount: (count: number) => void;
  goHome: () => void;
}

export const useShopStore = create<ShopState>((set) => ({
  currentView: "home",
  selectedCategoryId: null,
  selectedProductId: null,
  searchQuery: "",
  cartOpen: false,
  lastOrderId: null,
  cartItemCount: 0,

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
}));
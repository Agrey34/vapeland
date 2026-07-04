"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { useShopStore } from "@/store/shop-store";
import { useSessionId } from "@/modules/storefront/hooks/use-session";
import {
  fetchCategories,
  fetchProducts,
  fetchProduct,
  fetchCart,
  fetchOrders,
  fetchOrder,
  seedDatabase,
} from "@/modules/storefront/api-client";
import type { Category } from "@/modules/storefront/types";
import { fetchCurrentUser } from "@/modules/admin/api-client";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/modules/storefront/components/Header";
import { HeroBanner } from "@/modules/storefront/components/HeroBanner";
import { ProductGrid } from "@/modules/storefront/components/ProductGrid";
import { CategorySection } from "@/modules/storefront/components/CategorySection";
import { ProductDetail } from "@/modules/storefront/components/ProductDetail";
import { CartDrawer } from "@/modules/storefront/components/CartDrawer";
import { CheckoutForm } from "@/modules/storefront/components/CheckoutForm";
import { OrderConfirmation } from "@/modules/storefront/components/OrderConfirmation";
import { OrderHistory } from "@/modules/storefront/components/OrderHistory";
import { Footer } from "@/modules/storefront/components/Footer";
import AdminLayout from "@/modules/admin/components/AdminLayout";
import DashboardView from "@/modules/admin/components/DashboardView";
import ProductManager from "@/modules/admin/components/ProductManager";
import CategoryManager from "@/modules/admin/components/CategoryManager";
import OrderManager from "@/modules/admin/components/OrderManager";
import ReviewManager from "@/modules/admin/components/ReviewManager";
import UserManager from "@/modules/admin/components/UserManager";
import AuditLogView from "@/modules/admin/components/AuditLogView";
import LoginDialog from "@/modules/admin/components/LoginDialog";
import SecurityPolicyView from "@/modules/admin/components/SecurityPolicyView";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Create QueryClient OUTSIDE the component to avoid infinite re-renders
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});

function AdminViewRouter() {
  const { adminSection } = useShopStore();

  switch (adminSection) {
    case "dashboard":
      return <DashboardView />;
    case "products":
      return <ProductManager />;
    case "categories":
      return <CategoryManager />;
    case "orders":
      return <OrderManager />;
    case "reviews":
      return <ReviewManager />;
    case "users":
      return <UserManager />;
    case "audit-logs":
      return <AuditLogView />;
    case "security":
      return <SecurityPolicyView />;
    default:
      return <DashboardView />;
  }
}

function ShopContent() {
  const {
    currentView,
    selectedCategoryId,
    selectedProductId,
    searchQuery,
    navigate,
    setSearchQuery,
    lastOrderId,
    openAdmin,
    currentUser,
    authToken,
    login,
    logout,
  } = useShopStore();

  const sessionId = useSessionId();
  const seededRef = useRef(false);
  const [sortBy, setSortBy] = useState("newest");
  const [loginOpen, setLoginOpen] = useState(false);
  const restoringRef = useRef(false);
  const qc = useQueryClient();

  // Restore session on mount if token exists but no user
  useEffect(() => {
    if (authToken && !currentUser && !restoringRef.current) {
      restoringRef.current = true;
      fetchCurrentUser()
        .then(({ user }) => {
          login(user, authToken);
        })
        .catch(() => {
          // Token invalid, clear it
          logout();
        })
        .finally(() => {
          restoringRef.current = false;
        });
    }
  }, [authToken, currentUser, login, logout]);

  // Seed database on first visit
  useEffect(() => {
    if (seededRef.current) return;
    const seeded = localStorage.getItem("z-shop-seeded");
    if (seeded) {
      seededRef.current = true;
      return;
    }
    seededRef.current = true;
    seedDatabase()
      .then(() => {
        localStorage.setItem("z-shop-seeded", "true");
        qc.invalidateQueries({ queryKey: ["categories"] });
        qc.invalidateQueries({ queryKey: ["products"] });
      })
      .catch(() => {
        localStorage.setItem("z-shop-seeded", "true");
      });
  }, []);

  // Fetch categories
  const {
    data: categories = [],
    isLoading: categoriesLoading,
  } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
  });

  // Fetch featured products for home
  const { data: featuredProducts = [], isLoading: featuredLoading } = useQuery({
    queryKey: ["products", "featured"],
    queryFn: () => fetchProducts({ featured: true, limit: 8 }),
    enabled: currentView !== "admin",
  });

  // Fetch best sellers
  const { data: bestSellers = [], isLoading: bestSellersLoading } = useQuery({
    queryKey: ["products", "bestSeller"],
    queryFn: () => fetchProducts({ bestSeller: true, limit: 8 }),
    enabled: currentView !== "admin",
  });

  // Fetch new arrivals
  const { data: newArrivals = [], isLoading: newArrivalsLoading } = useQuery({
    queryKey: ["products", "newArrival"],
    queryFn: () => fetchProducts({ newArrival: true, limit: 8 }),
    enabled: currentView !== "admin",
  });

  // Fetch category products for sections on home page
  const featuredCategories = useMemo(
    () => categories.filter((c) => c.featured),
    [categories]
  );

  const categoryProductQueries = useQuery({
    queryKey: ["categories-products", featuredCategories.map((c) => c.id)],
    queryFn: async () => {
      const results = await Promise.all(
        featuredCategories.slice(0, 4).map(async (cat) => ({
          category: cat,
          products: await fetchProducts({ categoryId: cat.slug, limit: 6 }),
        }))
      );
      return results;
    },
    enabled: currentView === "home" && featuredCategories.length > 0,
  });

  // Category view products
  const { data: categoryProducts = [], isLoading: categoryProductsLoading } =
    useQuery({
      queryKey: ["products", "category", selectedCategoryId, sortBy],
      queryFn: () =>
        fetchProducts({
          categoryId: selectedCategoryId!,
          sort: sortBy === "price-asc" ? "price_asc" : sortBy === "price-desc" ? "price_desc" : sortBy,
        }),
      enabled: currentView === "category" && !!selectedCategoryId,
    });

  // Search products
  const { data: searchResults = [], isLoading: searchLoading } = useQuery({
    queryKey: ["products", "search", searchQuery],
    queryFn: () => fetchProducts({ search: searchQuery }),
    enabled: !!searchQuery,
  });

  // Product detail
  const { data: productDetailData, isLoading: productLoading } = useQuery({
    queryKey: ["product", selectedProductId],
    queryFn: () => fetchProduct(selectedProductId!),
    enabled: !!selectedProductId,
  });

  // Order confirmation
  const { data: lastOrder } = useQuery({
    queryKey: ["order", lastOrderId],
    queryFn: () => fetchOrder(lastOrderId!),
    enabled: !!lastOrderId,
  });

  // Orders list
  const { data: orders = [], isLoading: ordersLoading } = useQuery({
    queryKey: ["orders", sessionId],
    queryFn: () => fetchOrders(sessionId),
    enabled: currentView === "orders" && !!sessionId,
  });

  // Initial cart count
  useQuery({
    queryKey: ["cart", sessionId],
    queryFn: () => fetchCart(sessionId),
    enabled: !!sessionId,
  });

  const handleOpenAdmin = () => {
    if (!currentUser) {
      setLoginOpen(true);
    } else {
      openAdmin();
    }
  };

  const handleLoginSuccess = () => {
    openAdmin();
  };

  // Determine current view content
  const renderContent = () => {
    // Search results view
    if (searchQuery) {
      return (
        <motion.div
          key="search"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
        >
          <h1 className="text-xl font-bold sm:text-2xl">
            Results for &quot;{searchQuery}&quot;
          </h1>
          <div className="mt-6">
            <ProductGrid
              products={searchResults}
              loading={searchLoading}
              emptyMessage="No products found for your search."
            />
          </div>
        </motion.div>
      );
    }

    switch (currentView) {
      case "home":
        return (
          <motion.div
            key="home"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.25 }}
          >
            <HeroBanner />

            {/* Featured Products */}
            <section className="mx-auto max-w-7xl px-4 mt-10 sm:px-6 lg:px-8">
              <h2 className="text-xl font-bold sm:text-2xl">Featured Products</h2>
              <div className="mt-4">
                <ProductGrid
                  products={featuredProducts}
                  loading={featuredLoading}
                  emptyMessage="No featured products at the moment."
                />
              </div>
            </section>

            {/* Category sections */}
            {categoryProductQueries.data?.map(
              ({ category, products }) => (
                <CategorySection
                  key={category.id}
                  category={category}
                  products={products}
                  loading={false}
                  onViewAll={(slug) => navigate("category", slug)}
                />
              )
            )}

            {/* Best Sellers */}
            <section className="mx-auto max-w-7xl px-4 mt-10 sm:px-6 lg:px-8">
              <h2 className="text-xl font-bold sm:text-2xl">Best Sellers</h2>
              <div className="mt-4">
                <ProductGrid
                  products={bestSellers}
                  loading={bestSellersLoading}
                  emptyMessage="Check back soon for our best sellers."
                />
              </div>
            </section>

            {/* New Arrivals */}
            <section className="mx-auto max-w-7xl px-4 mt-10 mb-10 sm:px-6 lg:px-8">
              <h2 className="text-xl font-bold sm:text-2xl">New Arrivals</h2>
              <div className="mt-4">
                <ProductGrid
                  products={newArrivals}
                  loading={newArrivalsLoading}
                  emptyMessage="Check back soon for new arrivals."
                />
              </div>
            </section>
          </motion.div>
        );

      case "category": {
        const cat = categories.find((c) => c.slug === selectedCategoryId);
        return (
          <motion.div
            key={`category-${selectedCategoryId}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-xl font-bold sm:text-2xl">
                  {cat?.name || "Category"}
                </h1>
                {cat?.description && (
                  <p className="mt-1 text-sm text-muted-foreground">
                    {cat.description}
                  </p>
                )}
              </div>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="price-asc">Price: Low to High</SelectItem>
                  <SelectItem value="price-desc">Price: High to Low</SelectItem>
                  <SelectItem value="rating">Top Rated</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="mt-6">
              <ProductGrid
                products={categoryProducts}
                loading={categoryProductsLoading}
                emptyMessage="No products in this category yet."
              />
            </div>
          </motion.div>
        );
      }

      case "product":
        return (
          <ProductDetail
            product={productDetailData?.product}
            reviews={productDetailData?.reviews || []}
            loading={productLoading}
          />
        );

      case "checkout":
        return <CheckoutForm />;

      case "order-confirmation":
        return (
          <OrderConfirmation
            orderNumber={lastOrder?.orderNumber || ""}
            total={lastOrder?.total || 0}
          />
        );

      case "orders":
        return <OrderHistory orders={orders} loading={ordersLoading} />;

      default:
        return null;
    }
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    navigate("home");
  };

  const handleNavigateOrders = () => {
    navigate("orders");
  };

  // Admin view - with auth gate
  if (currentView === "admin") {
    // No token and no user → show login
    if (!currentUser && !authToken) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-background">
          <LoginDialog
            open={true}
            onOpenChange={(open) => {
              if (!open) {
                // User closed login dialog without logging in, go back to store
                useShopStore.getState().closeAdmin();
              }
            }}
            onSuccess={handleLoginSuccess}
          />
        </div>
      );
    }

    // Restoring session — token exists but user not yet loaded
    if (!currentUser && authToken) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-background">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="size-8 animate-spin text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Restoring session...</p>
          </div>
        </div>
      );
    }

    // Session restored or user is logged in
    if (currentUser) {
      return (
        <>
          <AdminLayout>
            <AdminViewRouter />
          </AdminLayout>
          <LoginDialog
            open={loginOpen}
            onOpenChange={setLoginOpen}
            onSuccess={handleLoginSuccess}
          />
        </>
      );
    }

    // Fallback while restoring
    return null;
  }

  // Storefront view
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header
        categories={categories}
        onSearch={handleSearch}
        onNavigateOrders={handleNavigateOrders}
        onOpenAdmin={handleOpenAdmin}
      />

      <main className="flex-1">
        <AnimatePresence mode="wait">{renderContent()}</AnimatePresence>
      </main>

      <Footer categories={categories} />
      <CartDrawer />

      {/* Login dialog available from storefront too */}
      <LoginDialog
        open={loginOpen}
        onOpenChange={setLoginOpen}
        onSuccess={handleLoginSuccess}
      />
    </div>
  );
}

export default function Home() {
  return (
    <QueryClientProvider client={queryClient}>
      <ShopContent />
    </QueryClientProvider>
  );
}
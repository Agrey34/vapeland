"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { useShopStore } from "@/store/shop-store";
import { useSessionId } from "@/modules/storefront/hooks/use-session";
import {
  fetchCategories,
  fetchCart,
  fetchHomepage,
  seedDatabase,
} from "@/modules/storefront/api-client";
import { fetchCurrentUser } from "@/modules/admin/api-client";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/modules/storefront/components/Header";
import { HeroBanner } from "@/modules/storefront/components/HeroBanner";
import { ProductGrid } from "@/modules/storefront/components/ProductGrid";
import {
  SuspenseCategoryPage,
  SuspenseProductPage,
  SuspenseSearchPage,
  SuspenseOrderHistory,
} from "@/modules/storefront/components/SuspensePages";
import { CheckoutForm } from "@/modules/storefront/components/CheckoutForm";
import { OrderConfirmation } from "@/modules/storefront/components/OrderConfirmation";
import { Footer } from "@/modules/storefront/components/Footer";
import { CartDrawer } from "@/modules/storefront/components/CartDrawer";
import AdminLayout from "@/modules/admin/components/AdminLayout";
import { SuspenseAdminView } from "@/modules/admin/components/SuspenseAdminView";
import LoginDialog from "@/modules/admin/components/LoginDialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

// Create QueryClient OUTSIDE the component to avoid infinite re-renders
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60_000, // 5 min — server revalidates at 60s anyway
      gcTime: 10 * 60_000,   // keep unused data 10 min
      retry: 1,
    },
  },
});

// ─── Home Page Content (single batched fetch) ──────────────────────────────

function HomePageContent() {
  const { navigate } = useShopStore();

  const { data: homepage, isLoading } = useQuery({
    queryKey: ["homepage"],
    queryFn: fetchHomepage,
    enabled: typeof window !== "undefined",
  });

  if (isLoading || !homepage) {
    return <HomePageSkeleton />;
  }

  return (
    <>
      <HeroBanner />

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-4 mt-10 sm:px-6 lg:px-8">
        <h2 className="text-xl font-bold sm:text-2xl">Featured Products</h2>
        <div className="mt-4">
          <ProductGrid
            products={homepage.featuredProducts}
            loading={false}
            emptyMessage="No featured products at the moment."
          />
        </div>
      </section>

      {/* Category Sections */}
      {homepage.featuredCategories.map((category) => (
        <section key={category.id} className="mt-10">
          <div className="flex items-center justify-between px-4 sm:px-6 md:px-8">
            <h2 className="text-xl font-bold sm:text-2xl">{category.name}</h2>
            <button
              onClick={() => navigate("category", category.slug)}
              className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              View All →
            </button>
          </div>
          <div className="mt-4">
            <ProductGrid
              products={homepage.categoryProducts[category.id] ?? []}
              loading={false}
              emptyMessage=""
            />
          </div>
        </section>
      ))}

      {/* Best Sellers */}
      <section className="mx-auto max-w-7xl px-4 mt-10 sm:px-6 lg:px-8">
        <h2 className="text-xl font-bold sm:text-2xl">Best Sellers</h2>
        <div className="mt-4">
          <ProductGrid
            products={homepage.bestSellers}
            loading={false}
            emptyMessage="Check back soon for our best sellers."
          />
        </div>
      </section>

      {/* New Arrivals */}
      <section className="mx-auto max-w-7xl px-4 mt-10 mb-10 sm:px-6 lg:px-8">
        <h2 className="text-xl font-bold sm:text-2xl">New Arrivals</h2>
        <div className="mt-4">
          <ProductGrid
            products={homepage.newArrivals}
            loading={false}
            emptyMessage="Check back soon for new arrivals."
          />
        </div>
      </section>
    </>
  );
}

function HomePageSkeleton() {
  return (
    <>
      <HeroBanner />
      {Array.from({ length: 4 }).map((_, i) => (
        <section key={i} className="mx-auto max-w-7xl px-4 mt-10 sm:px-6 lg:px-8">
          <Skeleton className="h-7 w-48" />
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {Array.from({ length: 4 }).map((_, j) => (
              <div key={j} className="space-y-3">
                <Skeleton className="aspect-square w-full rounded-lg" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-9 w-full" />
              </div>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}

// ─── Main Shop Content ─────────────────────────────────────────────────────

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
        qc.invalidateQueries({ queryKey: ["homepage"] });
      })
      .catch(() => {
        localStorage.setItem("z-shop-seeded", "true");
      });
  }, []);

  // Fetch categories (lightweight, kept here for Header nav + category pages)
  const {
    data: categories = [],
  } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
    enabled: typeof window !== 'undefined',
  });

  // Initial cart count (fire-and-forget, no need for Suspense)
  useQuery({
    queryKey: ["cart", sessionId],
    queryFn: () => fetchCart(sessionId),
    enabled: !!sessionId,
  });

  // Order confirmation data
  const { data: lastOrder } = useQuery({
    queryKey: ["order", lastOrderId],
    queryFn: async () => {
      const { fetchOrder } = await import("@/modules/storefront/api-client");
      return fetchOrder(lastOrderId!);
    },
    enabled: !!lastOrderId,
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

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    navigate("home");
  };

  const handleNavigateOrders = () => {
    navigate("orders");
  };

  // ─── Admin view ─────────────────────────────────────────────────────────
  if (currentView === "admin") {
    if (!currentUser && !authToken) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-background">
          <LoginDialog
            open={true}
            onOpenChange={(open) => {
              if (!open) useShopStore.getState().closeAdmin();
            }}
            onSuccess={handleLoginSuccess}
          />
        </div>
      );
    }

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

    if (currentUser) {
      return (
        <>
          <AdminLayout>
            <SuspenseAdminView section={useShopStore.getState().adminSection} />
          </AdminLayout>
          <LoginDialog
            open={loginOpen}
            onOpenChange={setLoginOpen}
            onSuccess={handleLoginSuccess}
          />
        </>
      );
    }

    return null;
  }

  // ─── Storefront view content ───────────────────────────────────────────
  const renderContent = () => {
    // Search results
    if (searchQuery) {
      return (
        <motion.div
          key="search"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
        >
          <SuspenseSearchPage searchQuery={searchQuery} />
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
            <HomePageContent />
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
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6">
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
            <SuspenseCategoryPage
              categoryId={selectedCategoryId!}
              sortBy={sortBy}
              categoryName={cat?.name}
              categoryDescription={cat?.description}
            />
          </motion.div>
        );
      }

      case "product":
        return <SuspenseProductPage productId={selectedProductId!} />;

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
        return <SuspenseOrderHistory sessionId={sessionId} />;

      default:
        return null;
    }
  };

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
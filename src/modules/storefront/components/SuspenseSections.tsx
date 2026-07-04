"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchProducts } from "@/modules/storefront/api-client";
import { ProductGrid } from "./ProductGrid";

// ─── Product Grid Section (suspense-enabled) ──────────────────────────────────

function SuspenseProductGrid({
  title,
  queryKey,
  queryFn,
  emptyMessage,
  className = "",
}: {
  title: string;
  queryKey: string[];
  queryFn: () => Promise<{ products: unknown[] }>;
  emptyMessage: string;
  className?: string;
}) {
  const { data, isLoading } = useQuery({
    queryKey,
    queryFn,
    enabled: typeof window !== 'undefined',
  });

  return (
    <section className={`mx-auto max-w-7xl px-4 mt-10 sm:px-6 lg:px-8 ${className}`}>
      <h2 className="text-xl font-bold sm:text-2xl">{title}</h2>
      <div className="mt-4">
        <ProductGrid
          products={data?.products ?? []}
          loading={isLoading}
          emptyMessage={emptyMessage}
        />
      </div>
    </section>
  );
}

// ─── Public Components ─────────────────────────────────────────────────────

export function FeaturedProductsSection() {
  return (
    <SuspenseProductGrid
      title="Featured Products"
      queryKey={["products", "featured"]}
      queryFn={() => fetchProducts({ featured: true, limit: 8 })}
      emptyMessage="No featured products at the moment."
    />
  );
}

export function BestSellersSection() {
  return (
    <SuspenseProductGrid
      title="Best Sellers"
      queryKey={["products", "bestSeller"]}
      queryFn={() => fetchProducts({ bestSeller: true, limit: 8 })}
      emptyMessage="Check back soon for our best sellers."
    />
  );
}

export function NewArrivalsSection() {
  return (
    <SuspenseProductGrid
      title="New Arrivals"
      queryKey={["products", "newArrival"]}
      queryFn={() => fetchProducts({ newArrival: true, limit: 8 })}
      emptyMessage="Check back soon for new arrivals."
      className="mb-10"
    />
  );
}

// ─── Category Products Section (for home page) ─────────────────────────────────

function SuspenseCategorySection({
  category,
  onViewAll,
}: {
  category: { id: string; slug: string; name: string; description?: string | null };
  onViewAll: (slug: string) => void;
}) {
  const { data, isLoading } = useQuery({
    queryKey: ["products", "category", category.slug, "home"],
    queryFn: () => fetchProducts({ categoryId: category.slug, limit: 6 }),
    enabled: typeof window !== 'undefined',
  });

  return (
    <section className="mt-10">
      <div className="flex items-center justify-between px-4 sm:px-6 md:px-8">
        <h2 className="text-xl font-bold sm:text-2xl">{category.name}</h2>
        <button
          onClick={() => onViewAll(category.slug)}
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          View All →
        </button>
      </div>
      <div className="mt-4">
        <ProductGrid
          products={data?.products ?? []}
          loading={isLoading}
          emptyMessage=""
        />
      </div>
    </section>
  );
}

export function SuspenseCategorySectionWrapper({
  category,
  onViewAll,
}: {
  category: { id: string; slug: string; name: string; description?: string | null };
  onViewAll: (slug: string) => void;
}) {
  return (
    <SuspenseCategorySection category={category} onViewAll={onViewAll} />
  );
}
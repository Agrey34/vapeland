"use client";

import { Suspense } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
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
  const { data } = useQuery({
    queryKey,
    queryFn,
    suspense: true,
  });

  return (
    <section className={`mx-auto max-w-7xl px-4 mt-10 sm:px-6 lg:px-8 ${className}`}>
      <h2 className="text-xl font-bold sm:text-2xl">{title}</h2>
      <div className="mt-4">
        <ProductGrid
          products={data?.products ?? []}
          loading={false}
          emptyMessage={emptyMessage}
        />
      </div>
    </section>
  );
}

// ─── Fallback skeleton for product sections ────────────────────────────────────

function ProductSectionSkeleton({ title }: { title: string }) {
  return (
    <section className="mx-auto max-w-7xl px-4 mt-10 sm:px-6 lg:px-8">
      <Skeleton className="h-7 w-48" />
      <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <Skeleton className="aspect-square w-full rounded-lg" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-9 w-full" />
          </div>
        ))}
      </div>
    </section>
  );
}

// ─── Public Wrapped Components ────────────────────────────────────────────────

export function FeaturedProductsSection() {
  return (
    <Suspense fallback={<ProductSectionSkeleton title="Featured Products" />}>
      <SuspenseProductGrid
        title="Featured Products"
        queryKey={["products", "featured"]}
        queryFn={() => fetchProducts({ featured: true, limit: 8 })}
        emptyMessage="No featured products at the moment."
      />
    </Suspense>
  );
}

export function BestSellersSection() {
  return (
    <Suspense fallback={<ProductSectionSkeleton title="Best Sellers" />}>
      <SuspenseProductGrid
        title="Best Sellers"
        queryKey={["products", "bestSeller"]}
        queryFn={() => fetchProducts({ bestSeller: true, limit: 8 })}
        emptyMessage="Check back soon for our best sellers."
      />
    </Suspense>
  );
}

export function NewArrivalsSection() {
  return (
    <Suspense fallback={<ProductSectionSkeleton title="New Arrivals" />}>
      <SuspenseProductGrid
        title="New Arrivals"
        queryKey={["products", "newArrival"]}
        queryFn={() => fetchProducts({ newArrival: true, limit: 8 })}
        emptyMessage="Check back soon for new arrivals."
        className="mb-10"
      />
    </Suspense>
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
  const { data } = useQuery({
    queryKey: ["products", "category", category.slug, "home"],
    queryFn: () => fetchProducts({ categoryId: category.slug, limit: 6 }),
    suspense: true,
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
          loading={false}
          emptyMessage=""
        />
      </div>
    </section>
  );
}

function CategorySectionSkeleton() {
  return (
    <section className="mt-10">
      <div className="flex items-center justify-between px-4 sm:px-6 md:px-8">
        <Skeleton className="h-7 w-40" />
        <Skeleton className="h-5 w-20" />
      </div>
      <div className="mt-4 flex gap-4 overflow-hidden px-4 sm:px-6 md:px-8">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="w-56 shrink-0 space-y-2">
            <Skeleton className="aspect-square w-full rounded-lg" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ))}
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
    <Suspense fallback={<CategorySectionSkeleton />}>
      <SuspenseCategorySection category={category} onViewAll={onViewAll} />
    </Suspense>
  );
}
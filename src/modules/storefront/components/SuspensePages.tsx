"use client";

import { Suspense } from "react";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import {
  fetchProducts,
  fetchProduct,
  fetchOrders,
} from "@/modules/storefront/api-client";
import { ProductGrid } from "./ProductGrid";
import { ProductDetail } from "./ProductDetail";
import { OrderHistory } from "./OrderHistory";

// ─── Category Page (suspense-enabled) ─────────────────────────────────────────

function SuspenseCategoryProducts({
  categoryId,
  sortBy,
  categoryName,
  categoryDescription,
}: {
  categoryId: string;
  sortBy: string;
  categoryName?: string;
  categoryDescription?: string | null;
}) {
  const sortParam =
    sortBy === "price-asc"
      ? "price_asc"
      : sortBy === "price-desc"
        ? "price_desc"
        : sortBy;

  const { data } = useQuery({
    queryKey: ["products", "category", categoryId, sortParam],
    queryFn: () => fetchProducts({ categoryId, sort: sortParam }),
    suspense: true,
  });

  return (
    <div>
      <div>
        <h1 className="text-xl font-bold sm:text-2xl">{categoryName || "Category"}</h1>
        {categoryDescription && (
          <p className="mt-1 text-sm text-muted-foreground">{categoryDescription}</p>
        )}
      </div>
      <div className="mt-6">
        <ProductGrid
          products={data?.products ?? []}
          loading={false}
          emptyMessage="No products in this category yet."
        />
      </div>
    </div>
  );
}

function CategoryProductsSkeleton() {
  return (
    <div>
      <Skeleton className="h-7 w-48" />
      <Skeleton className="mt-2 h-4 w-72" />
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <Skeleton className="aspect-square w-full rounded-lg" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-9 w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function SuspenseCategoryPage({
  categoryId,
  sortBy,
  categoryName,
  categoryDescription,
}: {
  categoryId: string;
  sortBy: string;
  categoryName?: string;
  categoryDescription?: string | null;
}) {
  return (
    <Suspense fallback={<CategoryProductsSkeleton />}>
      <SuspenseCategoryProducts
        categoryId={categoryId}
        sortBy={sortBy}
        categoryName={categoryName}
        categoryDescription={categoryDescription}
      />
    </Suspense>
  );
}

// ─── Product Detail (suspense-enabled) ───────────────────────────────────────

function SuspenseProductDetail({ productId }: { productId: string }) {
  const { data } = useQuery({
    queryKey: ["product", productId],
    queryFn: () => fetchProduct(productId),
    suspense: true,
  });

  return (
    <ProductDetail
      product={data?.product}
      reviews={data?.reviews || []}
      loading={false}
    />
  );
}

function ProductDetailSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-8 md:grid-cols-2">
        <Skeleton className="aspect-square w-full rounded-xl" />
        <div className="space-y-4">
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-4/6" />
          <Skeleton className="h-10 w-40" />
        </div>
      </div>
    </div>
  );
}

export function SuspenseProductPage({ productId }: { productId: string }) {
  return (
    <Suspense fallback={<ProductDetailSkeleton />}>
      <SuspenseProductDetail productId={productId} />
    </Suspense>
  );
}

// ─── Search Results (suspense-enabled) ───────────────────────────────────────

function SuspenseSearchResults({ searchQuery }: { searchQuery: string }) {
  const { data } = useQuery({
    queryKey: ["products", "search", searchQuery],
    queryFn: () => fetchProducts({ search: searchQuery }),
    suspense: true,
  });

  return (
    <div>
      <h1 className="text-xl font-bold sm:text-2xl">
        Results for &quot;{searchQuery}&quot;
      </h1>
      <div className="mt-6">
        <ProductGrid
          products={data?.products ?? []}
          loading={false}
          emptyMessage="No products found for your search."
        />
      </div>
    </div>
  );
}

function SearchResultsSkeleton({ searchQuery }: { searchQuery: string }) {
  return (
    <div>
      <h1 className="text-xl font-bold sm:text-2xl">
        Results for &quot;{searchQuery}&quot;
      </h1>
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <Skeleton className="aspect-square w-full rounded-lg" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function SuspenseSearchPage({ searchQuery }: { searchQuery: string }) {
  return (
    <Suspense fallback={<SearchResultsSkeleton searchQuery={searchQuery} />}>
      <SuspenseSearchResults searchQuery={searchQuery} />
    </Suspense>
  );
}

// ─── Order History (suspense-enabled) ────────────────────────────────────────

function SuspenseOrderHistory({ sessionId }: { sessionId: string }) {
  const { data: orders } = useQuery({
    queryKey: ["orders", sessionId],
    queryFn: () => fetchOrders(sessionId),
    suspense: true,
  });

  return <OrderHistory orders={orders ?? []} loading={false} />;
}

function OrderHistorySkeleton() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8 space-y-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <Skeleton key={i} className="h-24 w-full rounded-lg" />
      ))}
    </div>
  );
}

export function SuspenseOrderHistory({ sessionId }: { sessionId: string }) {
  return (
    <Suspense fallback={<OrderHistorySkeleton />}>
      <SuspenseOrderHistory sessionId={sessionId} />
    </Suspense>
  );
}
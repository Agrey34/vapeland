"use client";

import { useQuery } from "@tanstack/react-query";
import {
  fetchProducts,
  fetchProduct,
  fetchOrders,
} from "@/modules/storefront/api-client";
import { ProductGrid } from "./ProductGrid";
import { ProductDetail } from "./ProductDetail";
import { OrderHistory } from "./OrderHistory";

// ─── Category Page ──────────────────────────────────────────────────────────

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
  const sortParam =
    sortBy === "price-asc"
      ? "price_asc"
      : sortBy === "price-desc"
        ? "price_desc"
        : sortBy;

  const { data, isLoading } = useQuery({
    queryKey: ["products", "category", categoryId, sortParam],
    queryFn: () => fetchProducts({ categoryId, sort: sortParam }),
    enabled: typeof window !== 'undefined',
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
          loading={isLoading}
          emptyMessage="No products in this category yet."
        />
      </div>
    </div>
  );
}

// ─── Product Detail ─────────────────────────────────────────────────────────

export function SuspenseProductPage({ productId }: { productId: string }) {
  const { data, isLoading } = useQuery({
    queryKey: ["product", productId],
    queryFn: () => fetchProduct(productId),
    enabled: typeof window !== 'undefined',
  });

  return (
    <ProductDetail
      product={data?.product}
      reviews={data?.reviews || []}
      loading={isLoading}
    />
  );
}

// ─── Search Results ─────────────────────────────────────────────────────────

export function SuspenseSearchPage({ searchQuery }: { searchQuery: string }) {
  const { data, isLoading } = useQuery({
    queryKey: ["products", "search", searchQuery],
    queryFn: () => fetchProducts({ search: searchQuery }),
    enabled: typeof window !== 'undefined',
  });

  return (
    <div>
      <h1 className="text-xl font-bold sm:text-2xl">
        Results for &quot;{searchQuery}&quot;
      </h1>
      <div className="mt-6">
        <ProductGrid
          products={data?.products ?? []}
          loading={isLoading}
          emptyMessage="No products found for your search."
        />
      </div>
    </div>
  );
}

// ─── Order History ──────────────────────────────────────────────────────────

export function SuspenseOrderHistory({ sessionId }: { sessionId: string }) {
  const { data: orders, isLoading } = useQuery({
    queryKey: ["orders", sessionId],
    queryFn: () => fetchOrders(sessionId),
    enabled: typeof window !== 'undefined',
  });

  return <OrderHistory orders={orders ?? []} loading={isLoading} />;
}
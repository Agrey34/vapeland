"use client";

import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { ProductCard } from "./ProductCard";
import type { Product, Category } from "@/modules/storefront/types";

interface CategorySectionProps {
  category: Category;
  products: Product[];
  loading?: boolean;
  onViewAll: (slug: string) => void;
}

export function CategorySection({
  category,
  products,
  loading,
  onViewAll,
}: CategorySectionProps) {
  if (loading) {
    return (
      <section className="mt-10">
        <div className="flex items-center justify-between px-4 sm:px-6 md:px-8">
          <div className="h-7 w-40 animate-pulse rounded bg-muted" />
        </div>
        <div className="mt-4 flex gap-4 overflow-hidden px-4 sm:px-6 md:px-8">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="w-56 shrink-0 animate-pulse rounded-lg bg-muted"
              style={{ height: 320 }}
            />
          ))}
        </div>
      </section>
    );
  }

  if (products.length === 0) return null;

  return (
    <section className="mt-10">
      <div className="flex items-center justify-between px-4 sm:px-6 md:px-8">
        <h2 className="text-xl font-bold text-foreground sm:text-2xl">
          {category.name}
        </h2>
        <Button
          variant="ghost"
          className="gap-1 text-sm text-muted-foreground hover:text-foreground"
          onClick={() => onViewAll(category.slug)}
        >
          View All
          <ArrowRight size={16} />
        </Button>
      </div>
      <ScrollArea className="mt-4 w-full">
        <div className="flex gap-4 px-4 pb-4 sm:px-6 md:px-8">
          {products.map((product) => (
            <div key={product.id} className="w-52 shrink-0 sm:w-56 md:w-60">
              <ProductCard product={product} />
            </div>
          ))}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </section>
  );
}
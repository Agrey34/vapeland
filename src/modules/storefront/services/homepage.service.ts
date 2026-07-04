import { db } from "@/modules/shared/db";
import type { Product, Category } from "../types";

export interface HomepageData {
  featuredProducts: Product[];
  bestSellers: Product[];
  newArrivals: Product[];
  featuredCategories: Category[];
  categoryProducts: Record<string, Product[]>;
}

// ─── In-memory cache ─────────────────────────────────────────────────────────

let _cache: { data: HomepageData; expires: number } | null = null;
const CACHE_TTL = 60_000; // 60 seconds

export async function getHomepageData(): Promise<HomepageData> {
  // Check cache
  if (_cache && Date.now() < _cache.expires) {
    return _cache.data;
  }

  // ── Query 1: All homepage products in a single DB round-trip ────────────
  const allProducts = await db.product.findMany({
    where: {
      OR: [
        { featured: true },
        { isBestSeller: true },
        { isNewArrival: true },
      ],
    },
    orderBy: { createdAt: "desc" },
    take: 24,
    include: { category: true },
  });

  // Filter in-memory (cheap) instead of 3 separate DB queries
  const featuredProducts = allProducts.filter((p) => p.featured).slice(0, 8);
  const bestSellers = allProducts.filter((p) => p.isBestSeller).slice(0, 8);
  const newArrivals = allProducts.filter((p) => p.isNewArrival).slice(0, 8);

  // ── Query 2: Featured categories ────────────────────────────────────────
  const categories = await db.category.findMany({
    where: { featured: true },
    orderBy: { sortOrder: "asc" },
    take: 4,
  });

  // ── Query 3-N: Products per featured category (parallel) ────────────────
  const categoryProducts = await Promise.all(
    categories.map((cat) =>
      db.product.findMany({
        where: { categoryId: cat.id },
        orderBy: { createdAt: "desc" },
        take: 6,
        include: { category: true },
      })
    )
  );

  const data: HomepageData = {
    featuredProducts: featuredProducts as unknown as Product[],
    bestSellers: bestSellers as unknown as Product[],
    newArrivals: newArrivals as unknown as Product[],
    featuredCategories: categories,
    categoryProducts: Object.fromEntries(
      categories.map((cat, i) => [cat.id, categoryProducts[i]])
    ),
  };

  // Store in cache
  _cache = { data, expires: Date.now() + CACHE_TTL };

  return data;
}
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { db } from "@/modules/shared/db";
import { Prisma } from "@prisma/client";
import type { Product, Review, ProductsParams } from "../types";

export interface GetProductsResult {
  products: Product[];
  total: number;
  page: number;
  totalPages: number;
}

async function _getProducts(params: ProductsParams & { page?: number; limit?: number }): Promise<GetProductsResult> {
  const {
    categoryId: category,
    search,
    sort = "newest",
    featured,
    bestSeller,
    newArrival,
    page: pageParam = 1,
    limit: limitParam = 12,
  } = params;

  const page = Math.max(1, pageParam);
  const limit = Math.min(50, Math.max(1, limitParam));
  const skip = (page - 1) * limit;

  const where: Prisma.ProductWhereInput = {};

  if (category) {
    where.category = { slug: category };
  }

  if (search) {
    where.OR = [
      { name: { contains: search } },
      { description: { contains: search } },
      { tags: { contains: search } },
    ];
  }

  if (featured === true) {
    where.featured = true;
  }

  if (bestSeller === true) {
    where.isBestSeller = true;
  }

  if (newArrival === true) {
    where.isNewArrival = true;
  }

  let orderBy: Prisma.ProductOrderByWithRelationInput;
  switch (sort) {
    case "price_asc":
    case "price-asc":
      orderBy = { price: "asc" };
      break;
    case "price_desc":
    case "price-desc":
      orderBy = { price: "desc" };
      break;
    case "rating":
      orderBy = { rating: "desc" };
      break;
    case "newest":
    default:
      orderBy = { createdAt: "desc" };
      break;
  }

  const [products, total] = await Promise.all([
    db.product.findMany({
      where,
      orderBy,
      skip,
      take: limit,
      include: { category: true },
    }),
    db.product.count({ where }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return { products, total, page, totalPages };
}

// unstable_cache provides persistent HTTP-level caching with tag-based invalidation
// React.cache() provides request-level deduplication on top
export const getProducts = cache(
  unstable_cache(_getProducts, ["products"], {
    tags: ["products"],
  })
);

async function _getProductById(id: string): Promise<{ product: Product; reviews: Review[] } | null> {
  const product = await db.product.findUnique({
    where: { id },
    include: { category: true },
  });

  if (!product) return null;

  const reviews = await db.review.findMany({
    where: { productId: id },
    orderBy: { createdAt: "desc" },
  });

  return { product, reviews };
}

export const getProductById = cache(
  unstable_cache(_getProductById, ["product-by-id"], {
    tags: ["products"],
  })
);
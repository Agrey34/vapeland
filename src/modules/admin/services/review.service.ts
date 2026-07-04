import { cache } from "react";
import { db } from "@/modules/shared/db";
import { Prisma } from "@prisma/client";
import type { AdminReview } from "../types";

export interface GetAdminReviewsParams {
  productId?: string;
  page?: number;
  limit?: number;
}

export const getAdminReviews = cache(async function getAdminReviews(
  params: GetAdminReviewsParams = {}
): Promise<{ reviews: AdminReview[]; total: number; page: number; totalPages: number }> {
  const {
    productId,
    page = 1,
    limit = 20,
  } = params;

  const where: Prisma.ReviewWhereInput = {};
  if (productId) {
    where.productId = productId;
  }

  const [reviews, total] = await Promise.all([
    db.review.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    db.review.count({ where }),
  ]);

  // Look up product names for each review
  const productIds = [...new Set(reviews.map((r) => r.productId))];
  const products = await db.product.findMany({
    where: { id: { in: productIds } },
    select: { id: true, name: true },
  });
  const productMap = new Map(products.map((p) => [p.id, p.name]));

  const reviewsWithProduct = reviews.map((review) => ({
    ...review,
    productName: productMap.get(review.productId) ?? "Unknown Product",
  }));

  return {
    reviews: reviewsWithProduct as unknown as AdminReview[],
    total,
    page,
    totalPages: Math.ceil(total / limit),
  };
});

export async function deleteReview(id: string): Promise<void> {
  const existing = await db.review.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("Review not found");
  }

  await db.review.delete({ where: { id } });
}
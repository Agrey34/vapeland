import { db } from "@/modules/shared/db";
import type { Category } from "../types";

export async function getCategories(): Promise<Category[]> {
  const categories = await db.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      _count: {
        select: { products: true },
      },
    },
  });

  return categories;
}
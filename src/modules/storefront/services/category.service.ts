import { cache } from "react";
import { unstable_cache } from "next/cache";
import { db } from "@/modules/shared/db";
import type { Category } from "../types";

async function _getCategories(): Promise<Category[]> {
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

// unstable_cache provides persistent HTTP-level caching with tag-based invalidation
// React.cache() provides request-level deduplication on top
export const getCategories = cache(
  unstable_cache(_getCategories, ["categories"], {
    tags: ["categories"],
  })
);
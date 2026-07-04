import { cache } from "react";
import { db } from "@/modules/shared/db";
import { Prisma } from "@prisma/client";
import type { AdminCategory } from "../types";

export const getAdminCategories = cache(async function getAdminCategories(): Promise<AdminCategory[]> {
  const categories = await db.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      _count: {
        select: { products: true },
      },
    },
  });

  return categories as unknown as AdminCategory[];
});

export interface CreateCategoryData {
  name: string;
  slug?: string;
  description?: string;
  image?: string;
  featured?: boolean;
  sortOrder?: number;
}

export async function createCategory(data: CreateCategoryData, createdById?: string): Promise<AdminCategory> {
  if (!data.name) {
    throw new Error("name is required");
  }

  const categorySlug = data.slug || data.name.toLowerCase().replace(/\s+/g, "-");

  const category = await db.category.create({
    data: {
      name: data.name,
      slug: categorySlug,
      description: data.description ?? null,
      image: data.image ?? null,
      featured: data.featured ?? false,
      sortOrder: data.sortOrder ?? 0,
      createdById: createdById ?? null,
    },
  });

  return category as unknown as AdminCategory;
}

export interface UpdateCategoryData {
  name?: string;
  slug?: string;
  description?: string;
  image?: string;
  featured?: boolean;
  sortOrder?: number;
}

export async function updateCategory(
  id: string,
  data: UpdateCategoryData
): Promise<AdminCategory> {
  const existing = await db.category.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("Category not found");
  }

  const updateData: Prisma.CategoryUpdateInput = {};
  if (data.name !== undefined) updateData.name = data.name;
  if (data.slug !== undefined) {
    updateData.slug = data.slug;
  } else if (data.name !== undefined) {
    updateData.slug = data.name.toLowerCase().replace(/\s+/g, "-");
  }
  if (data.description !== undefined) updateData.description = data.description;
  if (data.image !== undefined) updateData.image = data.image;
  if (data.featured !== undefined) updateData.featured = data.featured;
  if (data.sortOrder !== undefined) updateData.sortOrder = data.sortOrder;

  const category = await db.category.update({
    where: { id },
    data: updateData,
  });

  return category as unknown as AdminCategory;
}

export async function deleteCategory(id: string): Promise<void> {
  const existing = await db.category.findUnique({
    where: { id },
    include: { _count: { select: { products: true } } },
  });

  if (!existing) {
    throw new Error("Category not found");
  }

  if (existing._count.products > 0) {
    throw new Error("Cannot delete category with products. Delete or reassign products first.");
  }

  await db.category.delete({ where: { id } });
}
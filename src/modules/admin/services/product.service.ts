import { cache } from "react";
import { db } from "@/modules/shared/db";
import { Prisma } from "@prisma/client";
import type { AdminProduct } from "../types";

export interface GetAdminProductsParams {
  search?: string;
  categoryId?: string;
  page?: number;
  limit?: number;
  sort?: string;
}

export const getAdminProducts = cache(async function getAdminProducts(
  params: GetAdminProductsParams = {}
): Promise<{ products: AdminProduct[]; total: number; page: number; totalPages: number }> {
  const {
    search = "",
    categoryId,
    page = 1,
    limit = 20,
    sort = "newest",
  } = params;

  const where: Prisma.ProductWhereInput = {};

  if (search) {
    where.OR = [
      { name: { contains: search } },
      { description: { contains: search } },
      { tags: { contains: search } },
    ];
  }

  if (categoryId) {
    where.categoryId = categoryId;
  }

  let orderBy: Prisma.ProductOrderByWithRelationInput;
  switch (sort) {
    case "name_asc":
    case "name-asc":
      orderBy = { name: "asc" };
      break;
    case "name_desc":
    case "name-desc":
      orderBy = { name: "desc" };
      break;
    case "price_asc":
    case "price-asc":
      orderBy = { price: "asc" };
      break;
    case "price_desc":
    case "price-desc":
      orderBy = { price: "desc" };
      break;
    case "stock_asc":
    case "stock-asc":
      orderBy = { stock: "asc" };
      break;
    case "stock_desc":
    case "stock-desc":
      orderBy = { stock: "desc" };
      break;
    case "createdAt-asc":
      orderBy = { createdAt: "asc" };
      break;
    case "createdAt-desc":
    case "newest":
    default:
      orderBy = { createdAt: "desc" };
      break;
  }

  const [products, total] = await Promise.all([
    db.product.findMany({
      where,
      orderBy,
      include: { category: true },
      skip: (page - 1) * limit,
      take: limit,
    }),
    db.product.count({ where }),
  ]);

  return {
    products: products as unknown as AdminProduct[],
    total,
    page,
    totalPages: Math.ceil(total / limit),
  };
});

export const getAdminProductById = cache(async function getAdminProductById(
  id: string
): Promise<AdminProduct> {
  const product = await db.product.findUnique({
    where: { id },
    include: { category: true },
  });

  if (!product) {
    throw new Error("Product not found");
  }

  return product as unknown as AdminProduct;
});

export interface CreateProductData {
  name: string;
  slug?: string;
  description: string;
  shortDesc?: string;
  price: number | string;
  compareAtPrice?: number | string | null;
  images?: unknown;
  categoryId: string;
  stock?: number;
  featured?: boolean;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  tags?: unknown;
}

export async function createProduct(data: CreateProductData, createdById?: string): Promise<AdminProduct> {
  if (!data.name || !data.description || data.price === undefined || !data.categoryId) {
    throw new Error("name, description, price, and categoryId are required");
  }

  const productSlug = data.slug || data.name.toLowerCase().replace(/\s+/g, "-");

  const imagesStr = typeof data.images === "string" ? data.images : JSON.stringify(data.images ?? []);
  const tagsStr = typeof data.tags === "string" ? data.tags : data.tags ? JSON.stringify(data.tags) : null;

  const product = await db.product.create({
    data: {
      name: data.name,
      slug: productSlug,
      description: data.description,
      shortDesc: data.shortDesc ?? null,
      price: parseFloat(String(data.price)),
      compareAtPrice: data.compareAtPrice ? parseFloat(String(data.compareAtPrice)) : null,
      images: imagesStr,
      categoryId: data.categoryId,
      stock: data.stock ?? 100,
      featured: data.featured ?? false,
      isBestSeller: data.isBestSeller ?? false,
      isNewArrival: data.isNewArrival ?? false,
      tags: tagsStr,
      createdById: createdById ?? null,
    },
    include: { category: true },
  });

  return product as unknown as AdminProduct;
}

export interface UpdateProductData {
  name?: string;
  slug?: string;
  description?: string;
  shortDesc?: string;
  price?: number | string;
  compareAtPrice?: number | string | null;
  images?: unknown;
  categoryId?: string;
  stock?: number;
  featured?: boolean;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  tags?: unknown;
}

export async function updateProduct(
  id: string,
  data: UpdateProductData
): Promise<AdminProduct> {
  const existing = await db.product.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("Product not found");
  }

  const updateData: Prisma.ProductUpdateInput = {};
  if (data.name !== undefined) updateData.name = data.name;
  if (data.slug !== undefined) {
    updateData.slug = data.slug;
  } else if (data.name !== undefined) {
    updateData.slug = data.name.toLowerCase().replace(/\s+/g, "-");
  }
  if (data.description !== undefined) updateData.description = data.description;
  if (data.shortDesc !== undefined) updateData.shortDesc = data.shortDesc;
  if (data.price !== undefined) updateData.price = parseFloat(String(data.price));
  if (data.compareAtPrice !== undefined) {
    updateData.compareAtPrice = data.compareAtPrice ? parseFloat(String(data.compareAtPrice)) : null;
  }
  if (data.images !== undefined) {
    updateData.images = typeof data.images === "string" ? data.images : JSON.stringify(data.images);
  }
  if (data.categoryId !== undefined) updateData.category = { connect: { id: data.categoryId } };
  if (data.stock !== undefined) updateData.stock = data.stock;
  if (data.featured !== undefined) updateData.featured = data.featured;
  if (data.isBestSeller !== undefined) updateData.isBestSeller = data.isBestSeller;
  if (data.isNewArrival !== undefined) updateData.isNewArrival = data.isNewArrival;
  if (data.tags !== undefined) {
    updateData.tags = typeof data.tags === "string" ? data.tags : data.tags ? JSON.stringify(data.tags) : null;
  }

  const product = await db.product.update({
    where: { id },
    data: updateData,
    include: { category: true },
  });

  return product as unknown as AdminProduct;
}

export async function deleteProduct(id: string): Promise<void> {
  // Wrap existence check, cart item cleanup, and product deletion
  // in a single transaction to prevent orphaned references.
  await db.$transaction(async (tx) => {
    const existing = await tx.product.findUnique({ where: { id } });
    if (!existing) {
      throw new Error("Product not found");
    }

    // Delete related cart items and the product atomically
    await tx.cartItem.deleteMany({ where: { productId: id } });
    await tx.product.delete({ where: { id } });
  }, {
    maxWait: 5000,
    timeout: 10000,
  });
}
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { Prisma } from "@prisma/client";
import { requireAuth } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/rbac";

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAuth(request, [PERMISSIONS.products.view]);
    if (auth.error) return auth.error;

    const { searchParams } = request.nextUrl;
    const search = searchParams.get("search") ?? "";
    const categoryId = searchParams.get("categoryId");
    const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
    const limit = Math.max(1, Math.min(100, parseInt(searchParams.get("limit") ?? "20", 10)));
    const sort = searchParams.get("sort") ?? "newest";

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

    return NextResponse.json({
      products,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("Error fetching admin products:", error);
    return NextResponse.json(
      { error: "Failed to fetch products" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth(request, [PERMISSIONS.products.create]);
    if (auth.error) return auth.error;

    const body = await request.json();
    const {
      name,
      slug,
      description,
      shortDesc,
      price,
      compareAtPrice,
      images,
      categoryId,
      stock,
      featured,
      isBestSeller,
      isNewArrival,
      tags,
    } = body;

    if (!name || !description || price === undefined || !categoryId) {
      return NextResponse.json(
        { error: "name, description, price, and categoryId are required" },
        { status: 400 }
      );
    }

    const productSlug = slug || name.toLowerCase().replace(/\s+/g, "-");

    const imagesStr = typeof images === "string" ? images : JSON.stringify(images ?? []);
    const tagsStr = typeof tags === "string" ? tags : tags ? JSON.stringify(tags) : null;

    const product = await db.product.create({
      data: {
        name,
        slug: productSlug,
        description,
        shortDesc: shortDesc ?? null,
        price: parseFloat(price),
        compareAtPrice: compareAtPrice ? parseFloat(compareAtPrice) : null,
        images: imagesStr,
        categoryId,
        stock: stock ?? 100,
        featured: featured ?? false,
        isBestSeller: isBestSeller ?? false,
        isNewArrival: isNewArrival ?? false,
        tags: tagsStr,
      },
      include: { category: true },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error("Error creating product:", error);
    return NextResponse.json(
      { error: "Failed to create product" },
      { status: 500 }
    );
  }
}
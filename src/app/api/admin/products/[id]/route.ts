import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { Prisma } from "@prisma/client";
import { requireAuth } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/rbac";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuth(request, [PERMISSIONS.products.view]);
    if (auth.error) return auth.error;

    const { id } = await params;
    const product = await db.product.findUnique({
      where: { id },
      include: { category: true },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({ product });
  } catch (error) {
    console.error("Error fetching product:", error);
    return NextResponse.json(
      { error: "Failed to fetch product" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuth(request, [PERMISSIONS.products.edit]);
    if (auth.error) return auth.error;

    const { id } = await params;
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

    const existing = await db.product.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const updateData: Prisma.ProductUpdateInput = {};
    if (name !== undefined) updateData.name = name;
    if (slug !== undefined) {
      updateData.slug = slug;
    } else if (name !== undefined) {
      updateData.slug = name.toLowerCase().replace(/\s+/g, "-");
    }
    if (description !== undefined) updateData.description = description;
    if (shortDesc !== undefined) updateData.shortDesc = shortDesc;
    if (price !== undefined) updateData.price = parseFloat(price);
    if (compareAtPrice !== undefined) {
      updateData.compareAtPrice = compareAtPrice ? parseFloat(compareAtPrice) : null;
    }
    if (images !== undefined) {
      updateData.images = typeof images === "string" ? images : JSON.stringify(images);
    }
    if (categoryId !== undefined) updateData.category = { connect: { id: categoryId } };
    if (stock !== undefined) updateData.stock = stock;
    if (featured !== undefined) updateData.featured = featured;
    if (isBestSeller !== undefined) updateData.isBestSeller = isBestSeller;
    if (isNewArrival !== undefined) updateData.isNewArrival = isNewArrival;
    if (tags !== undefined) {
      updateData.tags = typeof tags === "string" ? tags : tags ? JSON.stringify(tags) : null;
    }

    const product = await db.product.update({
      where: { id },
      data: updateData,
      include: { category: true },
    });

    return NextResponse.json({ product });
  } catch (error) {
    console.error("Error updating product:", error);
    return NextResponse.json(
      { error: "Failed to update product" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuth(request, [PERMISSIONS.products.delete]);
    if (auth.error) return auth.error;

    const { id } = await params;
    const existing = await db.product.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // Delete related cart items first
    await db.cartItem.deleteMany({ where: { productId: id } });

    // Delete the product
    await db.product.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting product:", error);
    return NextResponse.json(
      { error: "Failed to delete product" },
      { status: 500 }
    );
  }
}
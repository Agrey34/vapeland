import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { requireAuth } from "@/modules/shared/auth";
import {
  getAdminProductById,
  updateProduct,
  deleteProduct,
} from "@/modules/admin/services/product.service";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(request, ["products:view"]);
  if (auth.error) return auth.error;
  try {
    const { id } = await params;
    const product = await getAdminProductById(id);
    return NextResponse.json({ product });
  } catch (error) {
    console.error("Get product error:", error);
    return NextResponse.json({ error: "Failed to fetch product" }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(request, ["products:edit"]);
  if (auth.error) return auth.error;
  try {
    const { id } = await params;
    const body = await request.json();
    const product = await updateProduct(id, body);

    // Invalidate all related caches
    revalidateTag("products");
    revalidateTag("categories");
    revalidateTag("stats");

    return NextResponse.json({ product });
  } catch (error) {
    console.error("Update product error:", error);
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(request, ["products:delete"]);
  if (auth.error) return auth.error;
  try {
    const { id } = await params;
    await deleteProduct(id);

    // Invalidate all related caches
    revalidateTag("products");
    revalidateTag("categories");
    revalidateTag("stats");

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete product error:", error);
    return NextResponse.json({ error: "Failed to delete product" }, { status: 500 });
  }
}
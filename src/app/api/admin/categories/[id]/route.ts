import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { requireAuth } from "@/modules/shared/auth";
import {
  updateCategory,
  deleteCategory,
} from "@/modules/admin/services/category.service";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(request, ["categories:edit"]);
  if (auth.error) return auth.error;
  try {
    const { id } = await params;
    const body = await request.json();
    const category = await updateCategory(id, body);

    // Invalidate category and product caches
    revalidateTag("categories");
    revalidateTag("products");

    return NextResponse.json({ category });
  } catch (error) {
    console.error("Update category error:", error);
    return NextResponse.json({ error: "Failed to update category" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(request, ["categories:delete"]);
  if (auth.error) return auth.error;
  try {
    const { id } = await params;
    await deleteCategory(id);

    // Invalidate category and product caches
    revalidateTag("categories");
    revalidateTag("products");

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete category error:", error);
    return NextResponse.json({ error: "Failed to delete category" }, { status: 500 });
  }
}
import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { requireAuth } from "@/modules/shared/auth";
import {
  getAdminCategories,
  createCategory,
} from "@/modules/admin/services/category.service";
import { logActionAsync, buildAuditContext } from "@/modules/admin/services/audit.service";

export async function GET(request: NextRequest) {
  const auth = await requireAuth(request, ["categories:view"]);
  if (auth.error) return auth.error;
  try {
    const categories = await getAdminCategories();
    return NextResponse.json({ categories });
  } catch (error) {
    console.error("Categories list error:", error);
    return NextResponse.json({ error: "Failed to fetch categories" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAuth(request, ["categories:create"]);
  if (auth.error) return auth.error;
  const ctx = buildAuditContext(request, auth.user);
  try {
    const body = await request.json();
    const category = await createCategory(body, auth.user.id);

    // Invalidate category and product caches
    revalidateTag("categories");
    revalidateTag("products");

    logActionAsync({ ...ctx, action: "create", entity: "category", entityId: category.id, details: { name: category.name } });

    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    console.error("Create category error:", error);
    return NextResponse.json({ error: "Failed to create category" }, { status: 500 });
  }
}
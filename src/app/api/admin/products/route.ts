import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { requireAuth } from "@/modules/shared/auth";
import {
  getAdminProducts,
  createProduct,
} from "@/modules/admin/services/product.service";
import { logActionAsync, buildAuditContext } from "@/modules/admin/services/audit.service";

export async function GET(request: NextRequest) {
  const auth = await requireAuth(request, ["products:view"]);
  if (auth.error) return auth.error;
  try {
    const { searchParams } = request.nextUrl;
    const result = await getAdminProducts({
      search: searchParams.get("search") ?? "",
      categoryId: searchParams.get("categoryId") ?? undefined,
      page: Math.max(1, parseInt(searchParams.get("page") ?? "1", 10)),
      limit: Math.max(1, Math.min(100, parseInt(searchParams.get("limit") ?? "20", 10))),
      sort: searchParams.get("sort") ?? "newest",
    });
    return NextResponse.json(result);
  } catch (error) {
    console.error("Products list error:", error);
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAuth(request, ["products:create"]);
  if (auth.error) return auth.error;
  const ctx = buildAuditContext(request, auth.user);
  try {
    const body = await request.json();
    const product = await createProduct(body, auth.user.id);

    // Invalidate all related caches
    revalidateTag("products");
    revalidateTag("categories");
    revalidateTag("stats");

    logActionAsync({ ...ctx, action: "create", entity: "product", entityId: product.id, details: { name: product.name } });

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error("Create product error:", error);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
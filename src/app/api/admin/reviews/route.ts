import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { requireAuth } from "@/modules/shared/auth";
import {
  getAdminReviews,
  deleteReview,
} from "@/modules/admin/services/review.service";
import { logActionAsync, buildAuditContext } from "@/modules/admin/services/audit.service";

export async function GET(request: NextRequest) {
  const auth = await requireAuth(request, ["reviews:view"]);
  if (auth.error) return auth.error;
  try {
    const { searchParams } = request.nextUrl;
    const result = await getAdminReviews({
      productId: searchParams.get("productId") ?? undefined,
      page: Math.max(1, parseInt(searchParams.get("page") ?? "1", 10)),
      limit: Math.max(1, Math.min(100, parseInt(searchParams.get("limit") ?? "20", 10))),
    });
    return NextResponse.json(result);
  } catch (error) {
    console.error("Reviews list error:", error);
    return NextResponse.json({ error: "Failed to fetch reviews" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAuth(request, ["reviews:delete"]);
  if (auth.error) return auth.error;
  const ctx = buildAuditContext(request, auth.user);
  try {
    const { searchParams } = request.nextUrl;
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { error: "id query parameter is required" },
        { status: 400 }
      );
    }
    await deleteReview(id);

    // Invalidate review and product caches
    revalidateTag("reviews");
    revalidateTag("products");

    logActionAsync({ ...ctx, action: "delete", entity: "review", entityId: id });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete review error:", error);
    return NextResponse.json({ error: "Failed to delete review" }, { status: 500 });
  }
}
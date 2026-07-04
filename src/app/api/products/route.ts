import { NextRequest, NextResponse } from "next/server";
import { getProducts } from "@/modules/storefront/services/product.service";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const products = await getProducts({
      categoryId: searchParams.get("categoryId") || searchParams.get("category") || undefined,
      search: searchParams.get("search") || undefined,
      featured: searchParams.get("featured") === "true" || undefined,
      bestSeller: searchParams.get("bestSeller") === "true" || undefined,
      newArrival: searchParams.get("newArrival") === "true" || undefined,
      sort: searchParams.get("sort") || undefined,
      page: Number(searchParams.get("page")) || undefined,
      limit: Number(searchParams.get("limit")) || undefined,
    });
    return NextResponse.json(products, {
      headers: {
        "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
      },
    });
  } catch (error) {
    console.error("Products fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch products" },
      { status: 500 }
    );
  }
}
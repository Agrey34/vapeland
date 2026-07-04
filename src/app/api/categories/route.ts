import { NextResponse } from "next/server";
import { getCategories } from "@/modules/storefront/services/category.service";

export async function GET() {
  try {
    const categories = await getCategories();
    return NextResponse.json(
      { categories },
      {
        headers: {
          "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
        },
      }
    );
  } catch (error) {
    console.error("Categories fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}
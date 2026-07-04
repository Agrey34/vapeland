import { NextResponse } from "next/server";
import { getHomepageData } from "@/modules/storefront/services/homepage.service";

export async function GET() {
  try {
    const data = await getHomepageData();

    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
      },
    });
  } catch (error) {
    console.error("Homepage fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch homepage data" },
      { status: 500 }
    );
  }
}
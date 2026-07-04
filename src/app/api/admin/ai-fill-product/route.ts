import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/modules/shared/auth";
import { aiFillProductFromImage } from "@/modules/admin/services/ai-fill.service";

export async function POST(request: NextRequest) {
  const auth = await requireAuth(request, ["products:create"]);
  if (auth.error) return auth.error;
  try {
    const { image, mimeType } = await request.json();
    const product = await aiFillProductFromImage(image, mimeType);
    return NextResponse.json({ product });
  } catch (error) {
    console.error("AI fill product error:", error);
    return NextResponse.json(
      { error: "Failed to process image with AI. Please try again." },
      { status: 500 }
    );
  }
}
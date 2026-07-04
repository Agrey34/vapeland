import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import ZAI from "z-ai-web-dev-sdk";

const CATEGORY_MAP: Record<string, string> = {
  "box-mods": "Box Mods",
  "pod-systems": "Pod Systems",
  "e-liquids": "E-Liquids",
  "disposables": "Disposables",
  "accessories": "Accessories",
  "cbd-vapes": "CBD Vapes",
};

export async function POST(request: NextRequest) {
  const auth = await requireAuth(request, ["products:create"]);
  if (auth.error) return auth.error;

  try {
    const { image, mimeType } = await request.json();

    if (!image || !mimeType) {
      return NextResponse.json(
        { error: "Image data and MIME type are required" },
        { status: 400 }
      );
    }

    // Fetch categories from DB for context
    const categories = await db.category.findMany({
      select: { id: true, name: true, slug: true, description: true },
      orderBy: { sortOrder: "asc" },
    });

    const categoryList = categories
      .map((c) => `  - "${c.slug}" (${c.name}): ${c.description || "No description"}`)
      .join("\n");

    const zai = await ZAI.create();

    const prompt = `You are an expert product catalog manager for a premium vape shop called "Z Vape". Analyze this vape product image and generate complete product listing details.

AVAILABLE CATEGORIES (use the slug as categoryId):
${categoryList}

IMPORTANT: Your response MUST be valid JSON only. No markdown, no code fences, no explanation. Just the raw JSON object.

Return exactly this JSON structure:
{
  "name": "Product Name (specific, include brand/line if visible)",
  "shortDesc": "One compelling sentence for product cards (max 120 chars)",
  "description": "Detailed product description (3-5 sentences covering features, specs, and appeal). Use professional marketing language.",
  "price": 0.00,
  "compareAtPrice": null,
  "categoryId": "one-of-the-slug-values-above",
  "stock": 50,
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"],
  "featured": false,
  "isBestSeller": false,
  "isNewArrival": true
}

RULES:
- "price": Estimate a realistic US retail price in dollars based on the product type. Box mods $50-$200, pod systems $20-$60, disposables $10-$25, e-liquids $10-$30, accessories $5-$50, CBD vapes $25-$60.
- "compareAtPrice": Set to ~20-30% higher than price if the product looks like it could be on sale, otherwise null.
- "categoryId": MUST be one of: ${categories.map((c) => `"${c.slug}"`).join(", ")}. Choose the most accurate match.
- "tags": 4-8 relevant tags as a JSON array of strings (flavor profiles, device type, compatibility, etc.)
- "featured": true only if it looks premium/flagship
- "isBestSeller": false (default for new products)
- "isNewArrival": true (default for new products)
- "stock": Default to 50`;

    const response = await zai.chat.completions.createVision({
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            {
              type: "image_url",
              image_url: {
                url: `data:${mimeType};base64,${image}`,
              },
            },
          ],
        },
      ],
      thinking: { type: "disabled" },
    });

    const content = response.choices[0]?.message?.content;

    if (!content) {
      return NextResponse.json(
        { error: "AI failed to generate product details" },
        { status: 500 }
      );
    }

    // Parse the AI response - handle potential markdown code fences
    let jsonStr = content.trim();
    const fenceMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (fenceMatch) {
      jsonStr = fenceMatch[1].trim();
    }

    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(jsonStr);
    } catch {
      return NextResponse.json(
        { error: "AI returned invalid JSON. Please try again.", raw: content },
        { status: 500 }
      );
    }

    // Validate and sanitize
    const name = String(parsed.name || "Unknown Product").trim();
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    // Validate categoryId
    const validSlugs = categories.map((c) => c.slug);
    const categoryId = validSlugs.includes(String(parsed.categoryId))
      ? String(parsed.categoryId)
      : categories[0]?.slug || "";

    const result = {
      name,
      slug,
      shortDesc: String(parsed.shortDesc || "").slice(0, 200),
      description: String(parsed.description || ""),
      price: Math.round(Math.max(0.01, Number(parsed.price) || 29.99) * 100) / 100,
      compareAtPrice: parsed.compareAtPrice
        ? Math.round(Math.max(0, Number(parsed.compareAtPrice)) * 100) / 100
        : null,
      categoryId,
      stock: Math.max(0, Number(parsed.stock) || 50),
      tags: Array.isArray(parsed.tags)
        ? parsed.tags.map(String).join(", ")
        : String(parsed.tags || ""),
      featured: Boolean(parsed.featured),
      isBestSeller: Boolean(parsed.isBestSeller),
      isNewArrival: Boolean(parsed.isNewArrival),
    };

    return NextResponse.json({ product: result });
  } catch (error) {
    console.error("AI fill product error:", error);
    return NextResponse.json(
      { error: "Failed to process image with AI. Please try again." },
      { status: 500 }
    );
  }
}
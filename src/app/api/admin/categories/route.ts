import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/modules/shared/auth";
import {
  getAdminCategories,
  createCategory,
} from "@/modules/admin/services/category.service";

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
  try {
    const body = await request.json();
    const category = await createCategory(body);
    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    console.error("Create category error:", error);
    return NextResponse.json({ error: "Failed to create category" }, { status: 500 });
  }
}
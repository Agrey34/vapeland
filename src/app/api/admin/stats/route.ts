import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { Prisma } from "@prisma/client";
import { requireAuth } from "@/lib/auth";
import { PERMISSIONS } from "@/lib/rbac";

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAuth(request, [PERMISSIONS.dashboard.view]);
    if (auth.error) return auth.error;

    // Total revenue from paid orders
    const revenueResult = await db.order.aggregate({
      _sum: { total: true },
      where: { paymentStatus: "paid" },
    });
    const totalRevenue = revenueResult._sum.total ?? 0;

    // Total orders
    const totalOrders = await db.order.count();

    // Total products
    const totalProducts = await db.product.count();

    // Total categories
    const totalCategories = await db.category.count();

    // Total reviews
    const totalReviews = await db.review.count();

    // Low stock products (stock <= 10)
    const lowStockProducts = await db.product.count({
      where: { stock: { lte: 10 } },
    });

    // Pending orders
    const pendingOrders = await db.order.count({
      where: { status: "pending" },
    });

    // Orders by status
    const statuses = ["pending", "processing", "shipped", "delivered", "cancelled"] as const;
    const ordersByStatus: Record<string, number> = {};
    for (const status of statuses) {
      ordersByStatus[status] = await db.order.count({ where: { status } });
    }

    // Revenue by day (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const ordersLast7Days = await db.order.findMany({
      where: {
        paymentStatus: "paid",
        createdAt: { gte: sevenDaysAgo },
      },
      select: { total: true, createdAt: true },
    });

    const revenueMap = new Map<string, number>();
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const key = d.toISOString().split("T")[0];
      revenueMap.set(key, 0);
    }
    for (const order of ordersLast7Days) {
      const key = order.createdAt.toISOString().split("T")[0];
      if (revenueMap.has(key)) {
        revenueMap.set(key, (revenueMap.get(key) ?? 0) + order.total);
      }
    }
    const revenueByDay = Array.from(revenueMap.entries()).map(
      ([date, revenue]) => ({ date, revenue })
    );

    // Recent orders (last 5) with items
    const recentOrders = await db.order.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: { items: true },
    });

    // Top 5 products by quantity sold
    const topOrderItems = await db.orderItem.groupBy({
      by: ["productName"],
      _sum: { quantity: true, price: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 5,
    });
    const topProducts = topOrderItems.map((item) => ({
      name: item.productName,
      sold: item._sum.quantity ?? 0,
      revenue: (item._sum.price ?? 0) * (item._sum.quantity ?? 0),
    }));

    return NextResponse.json({
      stats: {
        totalRevenue,
        totalOrders,
        totalProducts,
        totalCategories,
        totalReviews,
        lowStockProducts,
        pendingOrders,
        ordersByStatus,
        revenueByDay,
        recentOrders,
        topProducts,
      },
    });
  } catch (error) {
    console.error("Error fetching admin stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch stats" },
      { status: 500 }
    );
  }
}
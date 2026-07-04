import { db } from "@/modules/shared/db";
import type { Order } from "../types";

export async function getOrders(sessionId: string): Promise<Order[]> {
  const orders = await db.order.findMany({
    where: { sessionId },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return orders;
}

export async function getOrderById(id: string): Promise<Order | null> {
  const order = await db.order.findUnique({
    where: { id },
    include: { items: true },
  });

  return order;
}
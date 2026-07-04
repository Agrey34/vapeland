import { cache } from "react";
import { db } from "@/modules/shared/db";
import type { Order } from "../types";

export const getOrders = cache(async function getOrders(sessionId: string): Promise<Order[]> {
  const orders = await db.order.findMany({
    where: { sessionId },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return orders;
});

export const getOrderById = cache(async function getOrderById(id: string): Promise<Order | null> {
  const order = await db.order.findUnique({
    where: { id },
    include: { items: true },
  });

  return order;
});
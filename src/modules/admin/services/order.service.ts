import { cache } from "react";
import { db } from "@/modules/shared/db";
import { Prisma } from "@prisma/client";
import type { AdminOrder } from "../types";

export interface GetAdminOrdersParams {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
  sort?: string;
}

export const getAdminOrders = cache(async function getAdminOrders(
  params: GetAdminOrdersParams = {}
): Promise<{ orders: AdminOrder[]; total: number; page: number; totalPages: number }> {
  const {
    status,
    search = "",
    page = 1,
    limit = 20,
    sort = "newest",
  } = params;

  const where: Prisma.OrderWhereInput = {};

  if (status) {
    where.status = status;
  }

  if (search) {
    where.orderNumber = { contains: search };
  }

  let orderBy: Prisma.OrderOrderByWithRelationInput;
  switch (sort) {
    case "total_asc":
      orderBy = { total: "asc" };
      break;
    case "total_desc":
      orderBy = { total: "desc" };
      break;
    case "newest":
    default:
      orderBy = { createdAt: "desc" };
      break;
  }

  const [orders, total] = await Promise.all([
    db.order.findMany({
      where,
      orderBy,
      include: {
        items: {
          include: { product: true },
        },
      },
      skip: (page - 1) * limit,
      take: limit,
    }),
    db.order.count({ where }),
  ]);

  return {
    orders: orders as unknown as AdminOrder[],
    total,
    page,
    totalPages: Math.ceil(total / limit),
  };
});

export const getAdminOrderById = cache(async function getAdminOrderById(id: string): Promise<AdminOrder> {
  const order = await db.order.findUnique({
    where: { id },
    include: { items: true },
  });

  if (!order) {
    throw new Error("Order not found");
  }

  return order as unknown as AdminOrder;
});

export interface UpdateOrderStatusData {
  status?: string;
  paymentStatus?: string;
}

export async function updateOrderStatus(
  id: string,
  data: UpdateOrderStatusData
): Promise<AdminOrder> {
  const existing = await db.order.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("Order not found");
  }

  const updateData: Record<string, string> = {};
  if (data.status !== undefined) updateData.status = data.status;
  if (data.paymentStatus !== undefined) updateData.paymentStatus = data.paymentStatus;

  const order = await db.order.update({
    where: { id },
    data: updateData,
    include: { items: true },
  });

  return order as unknown as AdminOrder;
}
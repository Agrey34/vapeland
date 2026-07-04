"use client";

import React, { useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  Search,
  Eye,
  ChevronLeft,
  ChevronRight,
  Truck,
  CreditCard,
  Package,
} from "lucide-react";
import {
  fetchAdminOrders,
  updateAdminOrder,
} from "@/modules/admin/api-client";
import type { AdminOrder } from "@/modules/admin/types";
import { useShopStore } from "@/store/shop-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  processing: "bg-blue-100 text-blue-800 border-blue-200",
  shipped: "bg-orange-100 text-orange-800 border-orange-200",
  delivered: "bg-green-100 text-green-800 border-green-200",
  cancelled: "bg-red-100 text-red-800 border-red-200",
};

const paymentColors: Record<string, string> = {
  paid: "bg-green-100 text-green-800 border-green-200",
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  failed: "bg-red-100 text-red-800 border-red-200",
  refunded: "bg-zinc-100 text-zinc-700 border-zinc-200",
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium capitalize ${
        statusColors[status.toLowerCase()] ??
        "bg-zinc-100 text-zinc-700 border-zinc-200"
      }`}
    >
      {status}
    </span>
  );
}

function PaymentBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium capitalize ${
        paymentColors[status.toLowerCase()] ??
        "bg-zinc-100 text-zinc-700 border-zinc-200"
      }`}
    >
      {status}
    </span>
  );
}

function OrderDetailDialog({
  order,
  open,
  onOpenChange,
}: {
  order: AdminOrder | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const queryClient = useQueryClient();
  const { currentUser } = useShopStore();
  const permissions = currentUser?.permissions ?? [];
  const canEdit = permissions.includes("orders:edit");
  const [newStatus, setNewStatus] = useState(order?.status ?? "pending");
  const [newPaymentStatus, setNewPaymentStatus] = useState(
    order?.paymentStatus ?? "pending"
  );

  React.useEffect(() => {
    if (order) {
      setNewStatus(order.status);
      setNewPaymentStatus(order.paymentStatus);
    }
  }, [order]);

  const updateMutation = useMutation({
    mutationFn: (data: { status: string; paymentStatus?: string }) =>
      updateAdminOrder(order!.id, data),
    onSuccess: () => {
      toast.success("Order updated");
      queryClient.invalidateQueries({ queryKey: ["admin", "orders"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
      onOpenChange(false);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  if (!order) return null;

  let shippingInfo: { [key: string]: string } = {};
  try {
    shippingInfo = JSON.parse(order.shippingAddress);
  } catch {
    // ignore
  }

  const handleUpdate = () => {
    updateMutation.mutate({ status: newStatus, paymentStatus: newPaymentStatus });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="size-5" />
            Order {order.orderNumber}
          </DialogTitle>
          <DialogDescription>
            Placed on {format(new Date(order.createdAt), "PPP p")}
          </DialogDescription>
        </DialogHeader>

        {/* Status & Payment Updates */}
        {canEdit && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium">Order Status</label>
            <Select value={newStatus} onValueChange={setNewStatus}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="processing">Processing</SelectItem>
                <SelectItem value="shipped">Shipped</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Payment Status</label>
            <Select value={newPaymentStatus} onValueChange={setNewPaymentStatus}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
                <SelectItem value="refunded">Refunded</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        )}

        {canEdit && (
        <DialogFooter>
          <Button
            onClick={handleUpdate}
            disabled={updateMutation.isPending}
          >
            {updateMutation.isPending ? "Updating..." : "Update Status"}
          </Button>
        </DialogFooter>
        )}

        <Separator />

        {/* Shipping Address */}
        <div>
          <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold">
            <Truck className="size-4" />
            Shipping Address
          </h3>
          <div className="rounded-lg bg-muted/50 p-3 text-sm">
            {shippingInfo.fullName && (
              <p className="font-medium">{shippingInfo.fullName}</p>
            )}
            {shippingInfo.addressLine1 && <p>{shippingInfo.addressLine1}</p>}
            {shippingInfo.addressLine2 && <p>{shippingInfo.addressLine2}</p>}
            <p>
              {[shippingInfo.city, shippingInfo.state, shippingInfo.zipCode]
                .filter(Boolean)
                .join(", ")}
            </p>
            {shippingInfo.country && <p>{shippingInfo.country}</p>}
            {shippingInfo.phone && <p className="mt-1">{shippingInfo.phone}</p>}
          </div>
        </div>

        <Separator />

        {/* Payment Method */}
        <div>
          <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold">
            <CreditCard className="size-4" />
            Payment
          </h3>
          <p className="text-sm">{order.paymentMethod || "N/A"}</p>
          <div className="mt-1">
            <PaymentBadge status={order.paymentStatus} />
          </div>
        </div>

        <Separator />

        {/* Order Items */}
        <div>
          <h3 className="mb-3 text-sm font-semibold">Order Items</h3>
          <div className="max-h-48 overflow-y-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead className="text-center">Qty</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="text-right">Subtotal</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {order.items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="max-w-[200px] truncate text-sm">
                      {item.productName}
                    </TableCell>
                    <TableCell className="text-center text-sm">
                      {item.quantity}
                    </TableCell>
                    <TableCell className="text-right text-sm">
                      {currencyFormatter.format(item.price)}
                    </TableCell>
                    <TableCell className="text-right text-sm font-medium">
                      {currencyFormatter.format(item.price * item.quantity)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>

        <Separator />

        {/* Order Totals */}
        <div className="space-y-1.5 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Subtotal</span>
            <span>{currencyFormatter.format(order.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Shipping</span>
            <span>{currencyFormatter.format(order.shipping)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Tax</span>
            <span>{currencyFormatter.format(order.tax)}</span>
          </div>
          <Separator />
          <div className="flex justify-between text-base font-semibold">
            <span>Total</span>
            <span>{currencyFormatter.format(order.total)}</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function OrderManager() {
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [detailOrder, setDetailOrder] = useState<AdminOrder | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const limit = 10;

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "orders", { status, search, page }],
    queryFn: () => fetchAdminOrders({ status: status || undefined, search: search || undefined, page, limit }),
  });

  const handleSearch = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setPage(1);
  }, []);

  const handleStatusChange = useCallback((value: string) => {
    setStatus(value === "all" ? "" : value);
    setPage(1);
  }, []);

  const orders = data?.orders ?? [];
  const totalPages = data?.totalPages ?? 1;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Orders</h1>
        <p className="text-sm text-muted-foreground">
          Manage and view all orders
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search order #..."
            value={search}
            onChange={handleSearch}
            className="pl-9"
          />
        </div>
        <Select value={status || "all"} onValueChange={handleStatusChange}>
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="processing">Processing</SelectItem>
            <SelectItem value="shipped">Shipped</SelectItem>
            <SelectItem value="delivered">Delivered</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="rounded-lg border">
        {isLoading ? (
          <div className="space-y-3 p-6">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : (
          <div className="max-h-96 overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order #</TableHead>
                  <TableHead className="hidden sm:table-cell">Date</TableHead>
                  <TableHead className="hidden md:table-cell">Items</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden sm:table-cell">Payment</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                      No orders found
                    </TableCell>
                  </TableRow>
                )}
                {orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">
                      {order.orderNumber}
                    </TableCell>
                    <TableCell className="hidden text-muted-foreground sm:table-cell">
                      {format(new Date(order.createdAt), "MMM d, yyyy")}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      {order.items.length}
                    </TableCell>
                    <TableCell className="font-medium">
                      {currencyFormatter.format(order.total)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={order.status} />
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <PaymentBadge status={order.paymentStatus} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8"
                        onClick={() => {
                          setDetailOrder(order);
                          setDetailOpen(true);
                        }}
                      >
                        <Eye className="size-4" />
                        <span className="sr-only">View</span>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              className="size-8"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
            >
              <ChevronLeft className="size-4" />
              <span className="sr-only">Previous</span>
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="size-8"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
            >
              <ChevronRight className="size-4" />
              <span className="sr-only">Next</span>
            </Button>
          </div>
        </div>
      )}

      {/* Order Detail Dialog */}
      <OrderDetailDialog
        order={detailOrder}
        open={detailOpen}
        onOpenChange={setDetailOpen}
      />
    </motion.div>
  );
}
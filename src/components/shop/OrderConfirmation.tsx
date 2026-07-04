"use client";

import { motion } from "framer-motion";
import { CheckCircle2, ShoppingBag, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useShopStore } from "@/store/shop-store";

interface OrderConfirmationProps {
  orderNumber: string;
  total: number;
}

export function OrderConfirmation({
  orderNumber,
  total,
}: OrderConfirmationProps) {
  const navigate = useShopStore((s) => s.navigate);
  const goHome = useShopStore((s) => s.goHome);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="mx-auto max-w-lg px-4 py-16 text-center"
    >
      <div className="flex justify-center">
        <CheckCircle2 size={80} className="text-emerald-500" />
      </div>
      <h1 className="mt-6 text-2xl font-bold text-foreground sm:text-3xl">
        Order Placed Successfully!
      </h1>
      <p className="mt-2 text-muted-foreground">
        Thank you for your purchase
      </p>

      <div className="mt-8 rounded-lg border bg-muted/50 p-6">
        <p className="text-sm text-muted-foreground">Order Number</p>
        <p className="mt-1 text-xl font-bold text-foreground">
          #{orderNumber}
        </p>
        <div className="mt-3 flex justify-center gap-6 text-sm text-muted-foreground">
          <div>
            <p className="text-xs">Total</p>
            <p className="font-semibold text-foreground">
              ${total.toFixed(2)}
            </p>
          </div>
          <div>
            <p className="text-xs">Status</p>
            <p className="font-semibold text-amber-600">Pending</p>
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Button
          onClick={goHome}
          variant="outline"
          className="gap-2"
        >
          <ShoppingBag size={16} />
          Continue Shopping
        </Button>
        <Button
          onClick={() => navigate("orders")}
          className="gap-2 bg-primary hover:bg-primary/90"
        >
          <Package size={16} />
          View Orders
        </Button>
      </div>
    </motion.div>
  );
}
"use client";

import { useRef, useEffect } from "react";
import Image from "next/image";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { useShopStore } from "@/store/shop-store";
import { useSessionId } from "@/modules/storefront/hooks/use-session";
import {
  fetchCart,
  updateCartItem,
  removeCartItem,
} from "@/modules/storefront/api-client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function CartDrawer() {
  const cartOpen = useShopStore((s) => s.cartOpen);
  const closeCart = useShopStore((s) => s.closeCart);
  const navigate = useShopStore((s) => s.navigate);
  const setCartItemCount = useShopStore((s) => s.setCartItemCount);
  const sessionId = useSessionId();
  const queryClient = useQueryClient();

  const { data: cartItems = [], isLoading } = useQuery({
    queryKey: ["cart", sessionId],
    queryFn: () => fetchCart(sessionId),
    enabled: cartOpen && !!sessionId,
  });

  // Update cart item count badge whenever cart items change
  const prevCountRef = useRef(0);
  useEffect(() => {
    const total = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    if (total !== prevCountRef.current) {
      prevCountRef.current = total;
      setCartItemCount(total);
    }
  }, [cartItems]);

  const updateMutation = useMutation({
    mutationFn: ({ id, quantity }: { id: string; quantity: number }) =>
      updateCartItem(id, quantity),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart", sessionId] });
    },
    onError: () => toast.error("Failed to update item"),
  });

  const removeMutation = useMutation({
    mutationFn: (id: string) => removeCartItem(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart", sessionId] });
      toast.success("Item removed");
    },
    onError: () => toast.error("Failed to remove item"),
  });

  const subtotal = cartItems.reduce(
    (sum, item) => sum + (item.product?.price ?? 0) * item.quantity,
    0
  );
  const shipping = subtotal >= 50 ? 0 : 9.99;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  const handleCheckout = () => {
    closeCart();
    navigate("checkout");
  };

  return (
    <Sheet open={cartOpen} onOpenChange={(open) => !open && closeCart()}>
      <SheetContent side="right" className="flex w-full flex-col p-0 sm:max-w-md">
        <SheetHeader className="px-4 py-4">
          <SheetTitle className="flex items-center gap-2 text-lg">
            <ShoppingBag size={20} />
            Shopping Cart
            {cartItems.length > 0 && (
              <span className="text-sm font-normal text-muted-foreground">
                ({cartItems.length} item{cartItems.length !== 1 ? "s" : ""})
              </span>
            )}
          </SheetTitle>
        </SheetHeader>

        {isLoading ? (
          <div className="flex-1 space-y-4 px-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex gap-3">
                <Skeleton className="h-20 w-20 shrink-0 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/4" />
                  <Skeleton className="h-8 w-24" />
                </div>
              </div>
            ))}
          </div>
        ) : cartItems.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
            <ShoppingBag size={64} className="text-muted-foreground/30" />
            <div>
              <p className="font-medium">Your cart is empty</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Add some items to get started
              </p>
            </div>
            <Button variant="outline" onClick={closeCart}>
              Continue Shopping
            </Button>
          </div>
        ) : (
          <>
            <ScrollArea className="flex-1 px-4">
              <div className="space-y-4 pb-4">
                {cartItems.map((item) => {
                  const images: string[] = item.product
                    ? JSON.parse(item.product.images || "[]")
                    : [];
                  const image = images[0] || "/images/placeholder.png";

                  return (
                    <div
                      key={item.id}
                      className="flex gap-3 rounded-lg border p-3"
                    >
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md bg-muted">
                        <Image
                          src={image}
                          alt={item.product?.name || "Product"}
                          fill
                          className="object-cover"
                          sizes="80px"
                        />
                      </div>
                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-medium leading-tight line-clamp-2">
                            {item.product?.name || "Product"}
                          </p>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 shrink-0 text-muted-foreground hover:text-destructive"
                            onClick={() => removeMutation.mutate(item.id)}
                          >
                            <Trash2 size={14} />
                          </Button>
                        </div>
                        <p className="text-sm font-semibold">
                          ${(item.product?.price ?? 0).toFixed(2)}
                        </p>
                        <div className="flex items-center gap-2">
                          <div className="flex items-center rounded border">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 rounded-r-none"
                              onClick={() =>
                                updateMutation.mutate({
                                  id: item.id,
                                  quantity: item.quantity - 1,
                                })
                              }
                              disabled={item.quantity <= 1}
                            >
                              <Minus size={12} />
                            </Button>
                            <span className="flex h-7 w-8 items-center justify-center border-x text-xs font-medium">
                              {item.quantity}
                            </span>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 rounded-l-none"
                              onClick={() =>
                                updateMutation.mutate({
                                  id: item.id,
                                  quantity: item.quantity + 1,
                                })
                              }
                            >
                              <Plus size={12} />
                            </Button>
                          </div>
                          <span className="text-xs text-muted-foreground">
                            $
                            {((item.product?.price ?? 0) * item.quantity).toFixed(
                              2
                            )}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>

            <SheetFooter className="flex-col gap-0 border-t px-4 py-4">
              <div className="w-full space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span>
                    {shipping === 0 ? (
                      <span className="text-emerald-600">Free</span>
                    ) : (
                      `$${shipping.toFixed(2)}`
                    )}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Est. Tax</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-base font-semibold">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>
              {subtotal > 0 && subtotal < 50 && (
                <p className="w-full text-center text-xs text-muted-foreground">
                  Add ${(50 - subtotal).toFixed(2)} more for free shipping!
                </p>
              )}
              <Button
                onClick={handleCheckout}
                className="w-full bg-primary hover:bg-primary/90"
                size="lg"
              >
                Proceed to Checkout
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StarRating } from "./StarRating";
import { useShopStore } from "@/store/shop-store";
import { useSessionId } from "@/modules/storefront/hooks/use-session";
import { addToCart } from "@/modules/storefront/api-client";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { Product } from "@/modules/storefront/types";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const navigate = useShopStore((s) => s.navigate);
  const setCartItemCount = useShopStore((s) => s.setCartItemCount);
  const [adding, setAdding] = useState(false);
  const sessionId = useSessionId();
  const queryClient = useQueryClient();

  const images: string[] = JSON.parse(product.images || "[]");
  const image = images[0] || "/images/placeholder.png";

  const handleCardClick = (e: React.MouseEvent) => {
    // Don't navigate if the click was on the button
    if ((e.target as HTMLElement).closest("button")) return;
    navigate("product", undefined, product.id);
  };

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!sessionId) return;
    setAdding(true);
    try {
      await addToCart(sessionId, product.id, 1);
      queryClient.invalidateQueries({ queryKey: ["cart", sessionId] });
      setCartItemCount(useShopStore.getState().cartItemCount + 1);
      toast.success("Added to cart!");
    } catch {
      toast.error("Failed to add to cart");
    } finally {
      setAdding(false);
    }
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -2 }}
      transition={{ duration: 0.2 }}
      onClick={handleCardClick}
      className="group cursor-pointer overflow-hidden rounded-lg border bg-card shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="relative aspect-square overflow-hidden">
        <Image
          src={image}
          alt={product.name}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
        />
        {/* Badges */}
        <div className="absolute left-2 top-2 flex flex-col gap-1">
          {product.isBestSeller && (
            <Badge className="bg-amber-500 text-white text-[10px] px-1.5 py-0">
              Best Seller
            </Badge>
          )}
          {product.isNewArrival && (
            <Badge className="bg-emerald-500 text-white text-[10px] px-1.5 py-0">
              New
            </Badge>
          )}
        </div>
      </div>
      <div className="p-3 sm:p-4">
        <h3 className="line-clamp-2 text-sm font-medium leading-snug text-foreground">
          {product.name}
        </h3>
        <StarRating
          rating={product.rating}
          count={product.reviewCount}
          size={14}
          className="mt-1.5"
        />
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-lg font-bold text-foreground">
            ${product.price.toFixed(2)}
          </span>
          {product.compareAtPrice && (
            <span className="text-sm text-muted-foreground line-through">
              ${product.compareAtPrice.toFixed(2)}
            </span>
          )}
        </div>
        <Button
          size="sm"
          onClick={handleAddToCart}
          disabled={adding || product.stock <= 0}
          className="mt-3 w-full gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90 text-xs sm:text-sm"
        >
          <ShoppingCart size={14} />
          {product.stock <= 0 ? "Out of Stock" : "Add to Cart"}
        </Button>
      </div>
    </motion.div>
  );
}
"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingCart,
  Zap,
  Badge as BadgeIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { StarRating } from "./StarRating";
import { useShopStore } from "@/store/shop-store";
import { useSessionId } from "@/modules/storefront/hooks/use-session";
import { addToCart } from "@/modules/storefront/api-client";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { Product, Review } from "@/modules/storefront/types";

interface ProductDetailProps {
  product: Product | undefined;
  reviews: Review[];
  loading: boolean;
}

export function ProductDetail({ product, reviews, loading }: ProductDetailProps) {
  const navigate = useShopStore((s) => s.navigate);
  const setCartItemCount = useShopStore((s) => s.setCartItemCount);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const sessionId = useSessionId();
  const queryClient = useQueryClient();

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Skeleton className="h-8 w-24" />
        <div className="mt-6 grid gap-8 md:grid-cols-2">
          <Skeleton className="aspect-square w-full rounded-xl" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-7 w-1/4" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) return null;

  const images: string[] = JSON.parse(product.images || "[]");
  const image = images[0] || "/images/placeholder.png";
  const tags: string[] = JSON.parse(product.tags || "[]");
  const hasDiscount =
    product.compareAtPrice && product.compareAtPrice > product.price;
  const discountPct = hasDiscount
    ? Math.round(
        ((product.compareAtPrice! - product.price) / product.compareAtPrice!) *
          100
      )
    : 0;

  const handleAddToCart = async () => {
    if (!sessionId) return;
    setAdding(true);
    try {
      await addToCart(sessionId, product.id, quantity);
      queryClient.invalidateQueries({ queryKey: ["cart", sessionId] });
      setCartItemCount(
        useShopStore.getState().cartItemCount + quantity
      );
      toast.success(`Added ${quantity} item(s) to cart!`);
    } catch {
      toast.error("Failed to add to cart");
    } finally {
      setAdding(false);
    }
  };

  const handleBuyNow = async () => {
    if (!sessionId) return;
    setAdding(true);
    try {
      await addToCart(sessionId, product.id, quantity);
      queryClient.invalidateQueries({ queryKey: ["cart", sessionId] });
      navigate("checkout");
    } catch {
      toast.error("Failed to proceed. Please try again.");
    } finally {
      setAdding(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8"
    >
      {/* Back button */}
      <button
        onClick={() => navigate("home")}
        className="mb-6 flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft size={16} />
        Back
      </button>

      <div className="grid gap-8 md:grid-cols-2">
        {/* Image */}
        <div className="relative aspect-square overflow-hidden rounded-xl bg-muted">
          <Image
            src={image}
            alt={product.name}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 50vw"
            priority
          />
          {discountPct > 0 && (
            <Badge className="absolute left-3 top-3 bg-red-500 text-white text-xs">
              -{discountPct}%
            </Badge>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col">
          {product.isBestSeller && (
            <Badge className="w-fit bg-amber-500 text-white mb-2 gap-1">
              <BadgeIcon size={12} />
              Best Seller
            </Badge>
          )}
          {product.isNewArrival && (
            <Badge className="w-fit bg-emerald-500 text-white mb-2 gap-1">
              <Zap size={12} />
              New Arrival
            </Badge>
          )}

          <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
            {product.name}
          </h1>

          <StarRating
            rating={product.rating}
            count={product.reviewCount}
            size={18}
            className="mt-2"
          />

          <div className="mt-3 flex items-baseline gap-3">
            <span className="text-3xl font-bold text-foreground">
              ${product.price.toFixed(2)}
            </span>
            {product.compareAtPrice && (
              <span className="text-lg text-muted-foreground line-through">
                ${product.compareAtPrice.toFixed(2)}
              </span>
            )}
          </div>

          {product.shortDesc && (
            <p className="mt-4 text-muted-foreground leading-relaxed">
              {product.shortDesc}
            </p>
          )}

          <Separator className="my-4" />

          {/* Quantity */}
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium">Quantity:</span>
            <div className="flex items-center rounded-lg border">
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 rounded-r-none"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
              >
                <Minus size={16} />
              </Button>
              <span className="flex h-9 w-10 items-center justify-center text-sm font-medium border-x">
                {quantity}
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 rounded-l-none"
                onClick={() =>
                  setQuantity((q) => Math.min(product.stock, q + 1))
                }
                disabled={quantity >= product.stock}
              >
                <Plus size={16} />
              </Button>
            </div>
            <span className="text-xs text-muted-foreground">
              {product.stock > 0
                ? `${product.stock} in stock`
                : "Out of stock"}
            </span>
          </div>

          {/* Buttons */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button
              size="lg"
              onClick={handleAddToCart}
              disabled={adding || product.stock <= 0}
              className="flex-1 gap-2 bg-primary hover:bg-primary/90"
            >
              <ShoppingCart size={18} />
              {adding ? "Adding..." : "Add to Cart"}
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={handleBuyNow}
              disabled={adding || product.stock <= 0}
              className="flex-1"
            >
              Buy Now
            </Button>
          </div>

          {/* Tags */}
          {tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {tags.map((tag) => (
                <Badge key={tag} variant="secondary">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Description */}
      <div className="mt-10">
        <Accordion type="single" collapsible>
          <AccordionItem value="description">
            <AccordionTrigger className="text-lg font-semibold">
              Product Description
            </AccordionTrigger>
            <AccordionContent>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>

      {/* Reviews */}
      <div className="mt-8">
        <h2 className="text-xl font-bold text-foreground">
          Customer Reviews
        </h2>
        {reviews.length > 0 && (
          <div className="mt-2">
            <StarRating rating={product.rating} count={product.reviewCount} size={20} />
          </div>
        )}
        <div className="mt-6 space-y-6">
          {reviews.length === 0 && (
            <p className="text-muted-foreground">
              No reviews yet. Be the first to review this product!
            </p>
          )}
          {reviews.map((review) => (
            <div key={review.id} className="rounded-lg border p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-sm font-medium">
                    {review.author.charAt(0).toUpperCase()}
                  </div>
                  <span className="font-medium text-sm">{review.author}</span>
                </div>
                <span className="text-xs text-muted-foreground">
                  {new Date(review.createdAt).toLocaleDateString()}
                </span>
              </div>
              <StarRating rating={review.rating} size={14} className="mt-2" />
              {review.comment && (
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                  {review.comment}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
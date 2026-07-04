"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useShopStore } from "@/store/shop-store";

export function HeroBanner() {
  const goHome = useShopStore((s) => s.goHome);

  return (
    <section className="relative mx-4 mt-4 overflow-hidden rounded-2xl sm:mx-6 md:mx-8 lg:mx-auto lg:max-w-7xl">
      <div className="relative h-64 md:h-96">
        {/* Background image */}
        <Image
          src="/images/hero-banner.png"
          alt="Hero banner — premium vaping products"
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
        {/* Content */}
        <div className="relative flex h-full flex-col justify-center px-6 sm:px-10 md:px-14">
          <h1 className="text-2xl font-bold leading-tight text-white sm:text-3xl md:text-4xl lg:text-5xl">
            Discover Premium Vaping Products
          </h1>
          <p className="mt-2 max-w-md text-sm text-white/80 sm:text-base md:mt-3 md:text-lg">
            Shop box mods, pod systems, e-liquids, disposables &amp; more
          </p>
          <Button
            onClick={goHome}
            size="lg"
            className="mt-4 w-fit gap-2 bg-primary hover:bg-primary/90 sm:mt-6"
          >
            Shop Now
            <ArrowRight size={18} />
          </Button>
        </div>
      </div>
    </section>
  );
}
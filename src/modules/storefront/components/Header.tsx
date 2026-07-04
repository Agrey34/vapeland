"use client";

import { useRef } from "react";
import { Search, ShoppingCart, Package, Shield } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useShopStore } from "@/store/shop-store";
import type { Category } from "@/modules/storefront/types";

interface HeaderProps {
  categories: Category[];
  onSearch: (query: string) => void;
  onNavigateOrders: () => void;
  onOpenAdmin: () => void;
}

export function Header({ categories, onSearch, onNavigateOrders, onOpenAdmin }: HeaderProps) {
  const {
    currentView,
    selectedCategoryId,
    searchQuery,
    setSearchQuery,
    cartOpen,
    openCart,
    navigate,
    goHome,
    cartItemCount,
  } = useShopStore();

  const searchRef = useRef<HTMLInputElement>(null);

  const handleSearch = () => {
    const q = searchRef.current?.value.trim();
    if (q) {
      setSearchQuery(q);
      onSearch(q);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const handleCategoryClick = (slug: string | null) => {
    if (slug === null) {
      goHome();
    } else {
      navigate("category", slug);
    }
  };

  const isAllActive = currentView === "home" && !searchQuery;

  return (
    <header className="sticky top-0 z-50 bg-zinc-900 text-white">
      {/* Top bar */}
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:gap-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <button
          onClick={goHome}
          className="shrink-0 text-xl font-bold tracking-tight sm:text-2xl"
        >
          <span className="text-primary">Z</span>{" "}
          <span>Vape</span>
        </button>

        {/* Search */}
        <div className="relative flex-1 max-w-xl">
          <Input
            ref={searchRef}
            type="text"
            placeholder="Search products..."
            defaultValue={searchQuery}
            onKeyDown={handleKeyDown}
            className="h-9 border-zinc-600 bg-zinc-800 pr-9 text-sm text-white placeholder:text-zinc-400 focus-visible:ring-primary"
          />
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-0 top-0 h-9 w-9 text-zinc-400 hover:text-white"
            onClick={handleSearch}
          >
            <Search size={18} />
          </Button>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 sm:gap-2">
          <Button
            variant="outline"
            size="sm"
            className="relative flex items-center gap-1.5 border-primary/40 text-primary hover:bg-primary hover:text-primary-foreground"
            onClick={onOpenAdmin}
          >
            <Shield size={16} />
            <span className="text-xs font-semibold sm:text-sm">CMS</span>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="relative text-zinc-300 hover:text-white"
            onClick={onNavigateOrders}
            title="Your Orders"
          >
            <Package size={22} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="relative text-zinc-300 hover:text-white"
            onClick={openCart}
          >
            <ShoppingCart size={22} />
            {cartItemCount > 0 && (
              <Badge className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs text-primary-foreground">
                {cartItemCount > 99 ? "99+" : cartItemCount}
              </Badge>
            )}
          </Button>
        </div>
      </div>

      {/* Category bar */}
      <div className="border-t border-zinc-700/50">
        <div className="flex items-center gap-1 overflow-x-auto px-4 py-1.5 sm:gap-2 sm:px-6 lg:px-8 scrollbar-none">
          <button
            onClick={() => handleCategoryClick(null)}
            data-active={isAllActive}
            className={`shrink-0 rounded-full px-3 py-1 text-sm transition-colors ${
              isAllActive
                ? "bg-primary text-primary-foreground font-medium"
                : "text-zinc-300 hover:bg-zinc-800 hover:text-white"
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleCategoryClick(cat.slug)}
              data-active={
                currentView === "category" && selectedCategoryId === cat.slug
              }
              className={`shrink-0 rounded-full px-3 py-1 text-sm transition-colors ${
                currentView === "category" &&
                selectedCategoryId === cat.slug
                  ? "bg-primary text-primary-foreground font-medium"
                  : "text-zinc-300 hover:bg-zinc-800 hover:text-white"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
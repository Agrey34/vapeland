"use client";

import React from "react";
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingBag,
  Star,
  ArrowLeft,
  Menu,
  Store,
} from "lucide-react";
import { useShopStore, type AdminSection } from "@/store/shop-store";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const navItems: { section: AdminSection; label: string; icon: React.ElementType }[] = [
  { section: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { section: "products", label: "Products", icon: Package },
  { section: "categories", label: "Categories", icon: FolderTree },
  { section: "orders", label: "Orders", icon: ShoppingBag },
  { section: "reviews", label: "Reviews", icon: Star },
];

function SidebarNav({
  onNavigate,
}: {
  onNavigate?: (section: AdminSection) => void;
}) {
  const { adminSection, setAdminSection, closeAdmin } = useShopStore();

  const handleNav = (section: AdminSection) => {
    setAdminSection(section);
    onNavigate?.(section);
  };

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-5">
        <Store className="size-6 text-foreground" />
        <span className="text-lg font-bold tracking-tight text-foreground">
          Z Shop Admin
        </span>
      </div>
      <Separator />

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-2 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = adminSection === item.section;
          return (
            <button
              key={item.section}
              onClick={() => handleNav(item.section)}
              className={cn(
                "flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
              )}
            >
              <Icon className="size-4" />
              {item.label}
            </button>
          );
        })}
      </nav>

      <Separator />

      {/* Back to Store */}
      <div className="p-2">
        <button
          onClick={closeAdmin}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent/50 hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to Store
        </button>
      </div>
    </div>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r bg-background md:block">
        <SidebarNav />
      </aside>

      {/* Mobile Sidebar */}
      <div className="md:hidden">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetContent side="left" className="w-64 p-0">
            <SheetHeader className="sr-only">
              <SheetTitle>Navigation</SheetTitle>
            </SheetHeader>
            <SidebarNav onNavigate={() => setMobileOpen(false)} />
          </SheetContent>
        </Sheet>
      </div>

      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Mobile Header */}
        <header className="flex items-center gap-3 border-b px-4 py-3 md:hidden">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="shrink-0">
                <Menu className="size-5" />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0">
              <SheetHeader className="sr-only">
                <SheetTitle>Navigation</SheetTitle>
              </SheetHeader>
              <SidebarNav onNavigate={() => setMobileOpen(false)} />
            </SheetContent>
          </Sheet>
          <div className="flex items-center gap-2">
            <Store className="size-5" />
            <span className="font-semibold">Admin</span>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
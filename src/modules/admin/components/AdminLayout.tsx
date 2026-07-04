"use client";

import React from "react";
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingBag,
  Star,
  Users,
  ArrowLeft,
  Menu,
  Store,
  LogOut,
  ScrollText,
  ShieldCheck,
} from "lucide-react";
import { useShopStore, type AdminSection } from "@/store/shop-store";
import { canAccessSection, type Role } from "@/modules/shared/rbac";
import { logoutAdmin } from "@/modules/admin/api-client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/modules/shared/utils";

const roleBadgeColors: Record<string, string> = {
  super_admin: "bg-purple-100 text-purple-800",
  admin: "bg-blue-100 text-blue-800",
  editor: "bg-orange-100 text-orange-800",
  viewer: "bg-zinc-100 text-zinc-700",
};

const roleLabels: Record<string, string> = {
  super_admin: "Super Admin",
  admin: "Admin",
  editor: "Editor",
  viewer: "Viewer",
};

const allNavItems: {
  section: AdminSection;
  label: string;
  icon: React.ElementType;
}[] = [
  { section: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { section: "products", label: "Products", icon: Package },
  { section: "categories", label: "Categories", icon: FolderTree },
  { section: "orders", label: "Orders", icon: ShoppingBag },
  { section: "reviews", label: "Reviews", icon: Star },
  { section: "users", label: "Users", icon: Users },
  { section: "audit-logs" as AdminSection, label: "Audit Log", icon: ScrollText },
  { section: "security" as AdminSection, label: "Security", icon: ShieldCheck },
];

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function UserMenu() {
  const { currentUser, logout: storeLogout } = useShopStore();

  if (!currentUser) return null;

  const handleLogout = async () => {
    try {
      await logoutAdmin();
    } catch {
      // ignore API errors, still log out locally
    }
    storeLogout();
    toast.success("Logged out");
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors hover:bg-accent/50">
          <Avatar className="size-8">
            <AvatarFallback className="bg-primary text-primary-foreground text-xs">
              {getInitials(currentUser.name)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 overflow-hidden text-left">
            <p className="truncate font-medium text-sm">{currentUser.name}</p>
            <p className="truncate text-xs text-muted-foreground">
              {currentUser.email}
            </p>
          </div>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="start" className="w-64">
        <DropdownMenuLabel className="flex items-center gap-2">
          <Avatar className="size-8">
            <AvatarFallback className="bg-primary text-primary-foreground text-xs">
              {getInitials(currentUser.name)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 overflow-hidden">
            <p className="truncate font-medium text-sm">{currentUser.name}</p>
            <p className="truncate text-xs text-muted-foreground">
              {currentUser.email}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <div className="px-2 py-1.5">
          <span
            className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
              roleBadgeColors[currentUser.role] ?? "bg-zinc-100 text-zinc-700"
            }`}
          >
            {roleLabels[currentUser.role] ?? currentUser.role}
          </span>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={handleLogout}
          className="text-destructive focus:text-destructive"
        >
          <LogOut className="mr-2 size-4" />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function SidebarNav({
  onNavigate,
}: {
  onNavigate?: (section: AdminSection) => void;
}) {
  const { adminSection, setAdminSection, closeAdmin, currentUser } =
    useShopStore();

  const role = (currentUser?.role ?? "viewer") as Role;

  const navItems = allNavItems.filter((item) =>
    canAccessSection(role, item.section)
  );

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
          Z Vape Admin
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

      {/* User Menu + Back to Store */}
      <div className="p-2 space-y-1">
        <UserMenu />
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
  const { currentUser } = useShopStore();

  const role = (currentUser?.role ?? "viewer") as Role;
  const navItems = allNavItems.filter((item) =>
    canAccessSection(role, item.section)
  );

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
          {/* Mobile user info */}
          {currentUser && (
            <div className="ml-auto flex items-center gap-2">
              <Badge
                variant="secondary"
                className={`text-xs ${
                  roleBadgeColors[currentUser.role] ?? ""
                }`}
              >
                {roleLabels[currentUser.role] ?? currentUser.role}
              </Badge>
              <Avatar className="size-7">
                <AvatarFallback className="bg-primary text-primary-foreground text-[10px]">
                  {getInitials(currentUser.name)}
                </AvatarFallback>
              </Avatar>
            </div>
          )}
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
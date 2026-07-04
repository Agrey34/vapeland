"use client";

import { Separator } from "@/components/ui/separator";
import type { Category } from "@/modules/storefront/types";

interface FooterProps {
  categories: Category[];
}

export function Footer({ categories }: FooterProps) {
  return (
    <footer className="mt-auto bg-zinc-900 text-zinc-300">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {/* Shop */}
          <div>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-white">
              Shop
            </h3>
            <ul className="space-y-2 text-sm">
              {categories.slice(0, 5).map((cat) => (
                <li key={cat.id}>
                  <span className="cursor-pointer transition-colors hover:text-white">
                    {cat.name}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-white">
              Account
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <span className="cursor-pointer transition-colors hover:text-white">
                  Your Orders
                </span>
              </li>
              <li>
                <span className="cursor-pointer transition-colors hover:text-white">
                  Returns
                </span>
              </li>
              <li>
                <span className="cursor-pointer transition-colors hover:text-white">
                  Help
                </span>
              </li>
            </ul>
          </div>

          {/* About */}
          <div>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-white">
              About
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <span className="cursor-pointer transition-colors hover:text-white">
                  About Z Vape
                </span>
              </li>
              <li>
                <span className="cursor-pointer transition-colors hover:text-white">
                  Careers
                </span>
              </li>
              <li>
                <span className="cursor-pointer transition-colors hover:text-white">
                  Press
                </span>
              </li>
            </ul>
          </div>

          {/* Connect */}
          <div>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-white">
              Connect
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <span className="cursor-pointer transition-colors hover:text-white">
                  Twitter
                </span>
              </li>
              <li>
                <span className="cursor-pointer transition-colors hover:text-white">
                  Instagram
                </span>
              </li>
              <li>
                <span className="cursor-pointer transition-colors hover:text-white">
                  Facebook
                </span>
              </li>
            </ul>
          </div>
        </div>

        <Separator className="my-8 bg-zinc-700" />

        <div className="flex flex-col items-center justify-between gap-4 text-sm text-zinc-400 sm:flex-row">
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-primary">Z Vape</span>
          </div>
          <p>&copy; 2024 Z Vape. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
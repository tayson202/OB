"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Search, ShoppingBag, User, X, Shield } from "lucide-react";
import { KhoraLogo } from "@/components/layout/KhoraLogo";
import { computeCartTotals, useCartStore } from "@/lib/store/cart";
import { useUIStore } from "@/lib/store/ui";
import { useGlobalSceneStore } from "@/engine/GlobalSceneManager";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/collections", label: "Collections" },
  { href: "/#studio", label: "3D Studio" },
  { href: "/atelier", label: "Atelier" },
  { href: "/collections?featured=true", label: "Editions" },
];

export function Header() {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");
  const [mobileOpen, setMobileOpen] = useState(false);
  const items = useCartStore((s) => s.items);
  const isHydrated = useCartStore((s) => s.isHydrated);
  const { openCart, openSearch } = useUIStore();
  const triggerTransition = useGlobalSceneStore((s) => s.triggerTransition);

  const itemCount = isHydrated ? computeCartTotals(items).itemCount : 0;

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b",
          isAdmin
            ? "bg-alabaster/95 text-ink border-sand-dark backdrop-blur-md"
            : "bg-obsidian/45 text-alabaster border-alabaster/12 backdrop-blur-xl"
        )}
      >
        <div className="khora-container h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-8">
            <Link
              href="/"
              onClick={() => triggerTransition(0.8)}
              aria-label="KHORA Home"
              className="shrink-0"
            >
              <KhoraLogo tone={isAdmin ? "dark" : "light"} />
            </Link>

            <nav className="hidden lg:flex items-center gap-7" aria-label="Primary">
              {NAV_LINKS.map((link) => {
                const active =
                  link.href !== "/#studio" &&
                  pathname.startsWith(link.href.split("?")[0]);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => triggerTransition(0.65)}
                    className={cn(
                      "font-mono text-[10px] uppercase tracking-[0.22em] transition-colors relative py-1",
                      isAdmin
                        ? active
                          ? "text-ink"
                          : "text-ink-muted hover:text-ink"
                        : active
                          ? "text-alabaster"
                          : "text-alabaster/70 hover:text-alabaster"
                    )}
                  >
                    {link.label}
                    {active && (
                      <span className="absolute left-0 right-0 -bottom-0.5 h-px bg-coral" />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={openSearch}
              className={cn(
                "h-9 w-9 inline-flex items-center justify-center transition-colors cursor-pointer",
                isAdmin
                  ? "text-ink-muted hover:text-ink"
                  : "text-alabaster/80 hover:text-alabaster"
              )}
              aria-label="Search garments"
            >
              <Search className="w-4 h-4" />
            </button>

            <Link
              href="/account"
              className={cn(
                "hidden sm:inline-flex h-9 w-9 items-center justify-center transition-colors",
                isAdmin
                  ? "text-ink-muted hover:text-ink"
                  : "text-alabaster/80 hover:text-alabaster"
              )}
              aria-label="Account"
            >
              <User className="w-4 h-4" />
            </Link>

            <Link
              href="/admin"
              className={cn(
                "hidden md:inline-flex h-9 items-center gap-1.5 px-2.5 font-mono text-[9px] uppercase tracking-[0.2em] border transition-colors",
                isAdmin
                  ? "border-navy bg-navy text-alabaster"
                  : "border-alabaster/20 text-alabaster/75 hover:border-coral hover:text-alabaster"
              )}
              title="Admin Console"
            >
              <Shield className="w-3 h-3" />
              <span>Admin</span>
            </Link>

            <button
              onClick={openCart}
              className="h-9 px-3.5 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] border border-coral bg-coral text-alabaster hover:bg-coral-hover transition-all cursor-pointer"
              aria-label={`Open shopping bag (${itemCount} items)`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Bag</span>
              <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[9px] bg-alabaster/20 rounded-full">
                {itemCount}
              </span>
            </button>

            <button
              onClick={() => setMobileOpen((v) => !v)}
              className={cn(
                "lg:hidden h-9 w-9 inline-flex items-center justify-center cursor-pointer",
                isAdmin ? "text-ink" : "text-alabaster"
              )}
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 top-16 bottom-0 z-40 khora-glass-strong lg:hidden overflow-y-auto"
          >
            <div className="khora-container py-10 flex flex-col gap-6 text-alabaster">
              {NAV_LINKS.map((link, idx) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => {
                    setMobileOpen(false);
                    triggerTransition(0.65);
                  }}
                  className="flex items-baseline justify-between border-b border-alabaster/12 pb-4"
                >
                  <span className="font-serif text-3xl">{link.label}</span>
                  <span className="font-mono text-[10px] text-coral tracking-[0.2em]">
                    0{idx + 1}
                  </span>
                </Link>
              ))}
              <div className="pt-4 flex flex-col gap-3 font-mono text-[11px] uppercase tracking-[0.2em]">
                <Link
                  href="/account"
                  onClick={() => setMobileOpen(false)}
                  className="py-2 text-alabaster/75 hover:text-alabaster"
                >
                  Account &amp; Orders
                </Link>
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="py-2 text-alabaster/75 hover:text-alabaster"
                >
                  Admin Console
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

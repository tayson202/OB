"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Search, X } from "lucide-react";
import { useUIStore } from "@/lib/store/ui";
import { formatCurrency } from "@/lib/utils";
import type { ProductWithDetails } from "@/types/database";

export function SearchOverlay() {
  const { isSearchOpen, closeSearch } = useUIStore();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ProductWithDetails[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isSearchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeSearch();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isSearchOpen, closeSearch]);

  useEffect(() => {
    if (!isSearchOpen) return;
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/products?q=${encodeURIComponent(query.trim())}`
        );
        const json = await res.json();
        if (active && Array.isArray(json.products)) {
          setResults(json.products);
        }
      } catch {
        if (active) setResults([]);
      } finally {
        if (active) setLoading(false);
      }
    }, 180);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, isSearchOpen]);

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-[100] bg-obsidian/70 backdrop-blur-sm flex items-start justify-center pt-16 sm:pt-24 px-4"
          onClick={closeSearch}
        >
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-alabaster border border-sand-dark shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 px-5 h-16 border-b border-sand-dark">
              <Search className="w-4 h-4 text-ink-muted shrink-0" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search silhouettes, materials, or SKUs (e.g. Trench, Chrome, Wool)..."
                className="flex-1 bg-transparent text-sm text-ink placeholder:text-ink-subtle outline-none"
              />
              <button
                onClick={closeSearch}
                className="p-1.5 text-ink-muted hover:text-ink cursor-pointer"
                aria-label="Close search"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-4">
              {loading ? (
                <p className="py-10 text-center font-mono text-[10px] uppercase tracking-[0.22em] text-ink-subtle">
                  Scanning archive...
                </p>
              ) : results.length === 0 ? (
                <p className="py-10 text-center text-sm text-ink-muted">
                  No garments matched &ldquo;{query}&rdquo;.
                </p>
              ) : (
                <ul className="divide-y divide-sand-dark">
                  {results.map((product) => {
                    const img =
                      product.images.find((i) => i.is_primary)?.url ??
                      product.images[0]?.url ??
                      "/images/capsule-obsidian.jpg";
                    return (
                      <li key={product.id}>
                        <Link
                          href={`/products/${product.slug}`}
                          onClick={closeSearch}
                          className="flex items-center gap-4 py-3 px-2 hover:bg-sand/60 transition-colors group"
                        >
                          <div className="relative w-14 h-16 bg-obsidian shrink-0 overflow-hidden">
                            <Image
                              src={img}
                              alt={product.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink-subtle">
                              {product.category?.name ?? "Archive"} · {product.sku}
                            </p>
                            <p className="font-serif text-xl text-ink truncate">
                              {product.name}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="font-mono text-xs text-ink">
                              {formatCurrency(
                                product.base_price_cents,
                                product.currency
                              )}
                            </p>
                            <span className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.18em] text-ink-subtle group-hover:text-coral transition-colors">
                              Inspect <ArrowUpRight className="w-3 h-3" />
                            </span>
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

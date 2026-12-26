"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Search, SlidersHorizontal } from "lucide-react";
import type { CategoryRecord, ProductWithDetails } from "@/types/database";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Button } from "@/components/ui/Button";
import { useGlobalSceneStore } from "@/engine/GlobalSceneManager";
import type { WorldEnvironment } from "@/engine/worldState";
import { cn, formatCurrency } from "@/lib/utils";

type SortOption = "featured" | "price-asc" | "price-desc" | "newest";

export function CollectionsClient({
  categories,
  products,
  initialCategory = "all",
  initialFeatured = false,
}: {
  categories: CategoryRecord[];
  products: ProductWithDetails[];
  initialCategory?: string;
  initialFeatured?: boolean;
}) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [featuredOnly, setFeaturedOnly] = useState(initialFeatured);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortOption>("featured");
  const { activeEnvironment, setEnvironment } = useGlobalSceneStore();

  const filtered = useMemo(() => {
    let list = products;
    if (selectedCategory !== "all") {
      list = list.filter((p) => p.category?.slug === selectedCategory);
    }
    if (featuredOnly) {
      list = list.filter((p) => p.featured);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.subtitle?.toLowerCase().includes(q) ?? false) ||
          (p.material_composition?.toLowerCase().includes(q) ?? false) ||
          p.sku.toLowerCase().includes(q)
      );
    }
    if (sort === "price-asc") {
      list = [...list].sort((a, b) => a.base_price_cents - b.base_price_cents);
    } else if (sort === "price-desc") {
      list = [...list].sort((a, b) => b.base_price_cents - a.base_price_cents);
    } else if (sort === "newest") {
      list = [...list].sort((a, b) => b.created_at.localeCompare(a.created_at));
    }
    return list;
  }, [products, selectedCategory, featuredOnly, search, sort]);

  return (
    <div className="pt-28 pb-24 min-h-screen text-alabaster">
      <div className="khora-container space-y-12">
        {/* Header framing the live 4-garment 3D Sanctuary behind */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-alabaster/12">
          <div className="space-y-3">
            <SectionLabel tone="dark">
              Chamber 04 · Live Capsule Sanctuary
            </SectionLabel>
            <h1 className="font-serif text-5xl sm:text-6xl text-alabaster leading-[0.98]">
              3D Collections Gallery
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2 khora-glass-soft p-1.5">
            {(["obsidian", "chrome", "atelier", "void"] as WorldEnvironment[]).map(
              (mode) => (
                <button
                  key={mode}
                  onClick={() => setEnvironment(mode)}
                  className={cn(
                    "px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.18em] cursor-pointer transition-colors",
                    activeEnvironment === mode
                      ? "bg-coral text-alabaster"
                      : "text-alabaster/65 hover:text-alabaster"
                  )}
                >
                  {mode}
                </button>
              )
            )}
          </div>
        </div>

        {/* Open vista letting users admire and click the 4 live 3D garments hovering in WebGL */}
        <div className="hidden md:flex h-64 items-end justify-center pb-4">
          <span className="khora-glass-soft px-4 py-1.5 font-mono text-[9px] uppercase tracking-[0.22em] text-alabaster/75">
            Click any hovering 3D silhouette above or browse archive cards below
          </span>
        </div>

        {/* Glass Filter Bar */}
        <div className="khora-glass p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                setSelectedCategory("all");
                setFeaturedOnly(false);
              }}
              className={cn(
                "px-3.5 h-9 font-mono text-[10px] uppercase tracking-[0.16em] border cursor-pointer transition-colors",
                selectedCategory === "all" && !featuredOnly
                  ? "bg-coral text-alabaster border-coral"
                  : "border-alabaster/15 text-alabaster/70 hover:text-alabaster"
              )}
            >
              All ({products.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => {
                  setSelectedCategory(cat.slug);
                  setFeaturedOnly(false);
                }}
                className={cn(
                  "px-3.5 h-9 font-mono text-[10px] uppercase tracking-[0.16em] border cursor-pointer transition-colors",
                  selectedCategory === cat.slug
                    ? "bg-alabaster text-obsidian border-alabaster"
                    : "border-alabaster/15 text-alabaster/70 hover:text-alabaster"
                )}
              >
                {cat.code} — {cat.name}
              </button>
            ))}
            <button
              onClick={() => setFeaturedOnly((v) => !v)}
              className={cn(
                "px-3.5 h-9 font-mono text-[10px] uppercase tracking-[0.16em] border cursor-pointer transition-colors",
                featuredOnly
                  ? "bg-coral text-alabaster border-coral"
                  : "border-alabaster/15 text-alabaster/70 hover:text-alabaster"
              )}
            >
              Editions
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-alabaster/45 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search archive..."
                className="h-9 pl-9 pr-4 w-full sm:w-52 khora-input-dark text-xs"
              />
            </div>

            <div className="relative inline-flex items-center">
              <SlidersHorizontal className="w-3.5 h-3.5 text-alabaster/45 absolute left-3 pointer-events-none" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortOption)}
                aria-label="Sort products"
                className="h-9 pl-9 pr-7 bg-obsidian/80 border border-alabaster/16 font-mono text-[10px] uppercase tracking-[0.16em] text-alabaster outline-none cursor-pointer"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="newest">Newest Arrivals</option>
              </select>
            </div>
          </div>
        </div>

        {/* Spatial Archive Grid */}
        {filtered.length === 0 ? (
          <div className="khora-glass py-20 text-center space-y-4">
            <p className="font-serif text-3xl text-alabaster">
              No matching garments found
            </p>
            <Button
              variant="outline-light"
              onClick={() => {
                setSelectedCategory("all");
                setFeaturedOnly(false);
                setSearch("");
              }}
            >
              Reset Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((product) => {
              const img =
                product.images.find((i) => i.is_primary)?.url ??
                product.images[0]?.url ??
                "/images/capsule-obsidian.jpg";
              const totalStock = product.variants.reduce(
                (sum, v) => sum + v.stock_quantity,
                0
              );
              return (
                <article
                  key={product.id}
                  className="group khora-glass flex flex-col justify-between transition-all hover:border-coral"
                >
                  <div>
                    <div className="flex items-center justify-between px-4 py-3 border-b border-alabaster/10 font-mono text-[9px] uppercase tracking-[0.2em]">
                      <span className="text-alabaster/55">
                        {product.category?.code ?? "01"} —{" "}
                        {product.category?.name ?? "Archive"}
                      </span>
                      <span
                        className={
                          totalStock > 0 ? "text-alabaster/70" : "text-coral"
                        }
                      >
                        {totalStock > 0 ? `${totalStock} units` : "Sold out"}
                      </span>
                    </div>

                    <Link
                      href={`/products/${product.slug}`}
                      className="block relative aspect-[3/3.6] bg-obsidian overflow-hidden"
                    >
                      <Image
                        src={img}
                        alt={product.name}
                        fill
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105 opacity-92 group-hover:opacity-100"
                      />
                    </Link>

                    <div className="p-5 space-y-2">
                      <div className="flex items-baseline justify-between gap-2">
                        <Link
                          href={`/products/${product.slug}`}
                          className="font-serif text-2xl text-alabaster group-hover:text-coral transition-colors"
                        >
                          {product.name}
                        </Link>
                        <span className="font-mono text-sm text-alabaster">
                          {formatCurrency(product.base_price_cents)}
                        </span>
                      </div>
                      <p className="text-xs text-alabaster/65 line-clamp-2 leading-relaxed">
                        {product.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-3 border-t border-alabaster/10 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5">
                      {Array.from(
                        new Map(
                          product.variants.map((v) => [
                            v.finish_key,
                            v.color_hex,
                          ])
                        ).entries()
                      ).map(([key, hex]) => (
                        <span
                          key={key}
                          className="w-3 h-3 rounded-full border border-alabaster/30"
                          style={{ backgroundColor: hex }}
                          title={key}
                        />
                      ))}
                    </div>

                    <Link href={`/products/${product.slug}`}>
                      <Button variant="coral" size="sm">
                        <span>Inspect 3D</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </Button>
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

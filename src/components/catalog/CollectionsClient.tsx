"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Search, SlidersHorizontal } from "lucide-react";
import type { CategoryRecord, ProductWithDetails } from "@/types/database";
import { LazyGarmentScene } from "@/components/three/LazyGarmentScene";
import type { EnvironmentMode } from "@/components/three/materialPresets";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Button } from "@/components/ui/Button";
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
  const [previewEnv, setPreviewEnv] = useState<EnvironmentMode>("obsidian");
  const [spotlightSlug, setSpotlightSlug] = useState(
    products[0]?.slug ?? ""
  );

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

  const spotlight =
    filtered.find((p) => p.slug === spotlightSlug) ??
    filtered[0] ??
    products[0] ??
    null;

  return (
    <div className="pt-24 pb-24 bg-alabaster min-h-screen">
      <div className="khora-container space-y-14">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-sand-dark pb-10">
          <div className="space-y-3">
            <SectionLabel>AW26 Archive · Interactive Catalog</SectionLabel>
            <h1 className="font-serif text-5xl sm:text-6xl text-ink leading-[0.98]">
              3D Collections Gallery
            </h1>
          </div>
          <p className="text-sm text-ink-muted max-w-md leading-relaxed">
            Switch between architectural lighting environments to inspect
            bonded wool drape, liquid-chrome membrane sheen, and hardware across
            every numbered capsule.
          </p>
        </div>

        {/* Interactive Capsule Stage Preview (Stitch Screen 2 top card) */}
        {spotlight && (
          <div className="grid grid-cols-1 lg:grid-cols-12 border border-sand-dark bg-paper">
            <div className="lg:col-span-7 relative h-[380px] sm:h-[460px] bg-obsidian">
              <LazyGarmentScene
                archetype={spotlight.model_archetype}
                modelUrl={spotlight.model_url}
                finishKey={spotlight.default_finish}
                environment={previewEnv}
                cameraAngle="hero"
                autoRotate
                fallbackImage={
                  spotlight.images[0]?.url ?? "/images/capsule-obsidian.jpg"
                }
                fallbackAlt={spotlight.name}
              />
              <div className="absolute top-4 left-4 flex items-center gap-1.5 bg-obsidian/70 backdrop-blur-md p-1 border border-alabaster/15">
                {(["obsidian", "chrome", "atelier"] as EnvironmentMode[]).map(
                  (mode) => (
                    <button
                      key={mode}
                      onClick={() => setPreviewEnv(mode)}
                      className={cn(
                        "px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.18em] transition-colors cursor-pointer",
                        previewEnv === mode
                          ? "bg-coral text-alabaster"
                          : "text-alabaster/70 hover:text-alabaster"
                      )}
                    >
                      {mode}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="lg:col-span-5 p-7 sm:p-10 flex flex-col justify-between">
              <div className="space-y-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-subtle">
                  Active Stage · {spotlight.category?.code ?? "01"} /{" "}
                  {spotlight.category?.name ?? "Archive"}
                </p>
                <h2 className="font-serif text-4xl text-ink leading-tight">
                  {spotlight.name}
                </h2>
                <p className="text-sm text-ink-muted leading-relaxed">
                  {spotlight.description}
                </p>

                <div className="pt-4 border-t border-sand-dark grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink-subtle">
                      Primary Material
                    </p>
                    <p className="text-ink mt-1 font-medium">
                      {spotlight.gsm_weight} · {spotlight.origin}
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink-subtle">
                      Signature Price
                    </p>
                    <p className="font-mono text-ink mt-1 font-medium">
                      {formatCurrency(spotlight.base_price_cents)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-7 flex flex-wrap gap-3">
                <Link href={`/products/${spotlight.slug}`} className="flex-1">
                  <Button variant="primary" size="lg" className="w-full">
                    <span>Configure in 3D Studio</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Filters, Search & Sort Bar */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-sand-dark pb-6">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                setSelectedCategory("all");
                setFeaturedOnly(false);
              }}
              className={cn(
                "px-4 h-9 font-mono text-[10px] uppercase tracking-[0.18em] border transition-colors cursor-pointer",
                selectedCategory === "all" && !featuredOnly
                  ? "bg-navy text-alabaster border-navy"
                  : "bg-paper text-ink-muted border-sand-dark hover:border-ink"
              )}
            >
              All Capsules ({products.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => {
                  setSelectedCategory(cat.slug);
                  setFeaturedOnly(false);
                }}
                className={cn(
                  "px-4 h-9 font-mono text-[10px] uppercase tracking-[0.18em] border transition-colors cursor-pointer",
                  selectedCategory === cat.slug
                    ? "bg-navy text-alabaster border-navy"
                    : "bg-paper text-ink-muted border-sand-dark hover:border-ink"
                )}
              >
                {cat.code} — {cat.name}
              </button>
            ))}
            <button
              onClick={() => setFeaturedOnly((v) => !v)}
              className={cn(
                "px-4 h-9 font-mono text-[10px] uppercase tracking-[0.18em] border transition-colors cursor-pointer",
                featuredOnly
                  ? "bg-coral text-alabaster border-coral"
                  : "bg-paper text-ink-muted border-sand-dark hover:border-ink"
              )}
            >
              Editions
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search archive..."
                className="h-9 pl-9 pr-4 w-full sm:w-56 bg-paper border border-sand-dark text-xs text-ink outline-none focus:border-navy"
              />
            </div>

            <div className="relative inline-flex items-center">
              <SlidersHorizontal className="w-3.5 h-3.5 text-ink-subtle absolute left-3 pointer-events-none" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortOption)}
                aria-label="Sort products"
                className="h-9 pl-9 pr-7 bg-paper border border-sand-dark font-mono text-[10px] uppercase tracking-[0.16em] text-ink outline-none focus:border-navy cursor-pointer"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="newest">Newest Arrivals</option>
              </select>
            </div>
          </div>
        </div>

        {/* Archive Grid */}
        {filtered.length === 0 ? (
          <div className="py-20 text-center border border-sand-dark bg-paper">
            <p className="font-serif text-3xl text-ink mb-2">
              No matching garments found
            </p>
            <p className="text-sm text-ink-muted mb-6">
              Try resetting your search query or choosing a different capsule.
            </p>
            <Button
              variant="outline"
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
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
                  onMouseEnter={() => setSpotlightSlug(product.slug)}
                  className="group bg-paper border border-sand-dark flex flex-col justify-between transition-colors hover:border-navy"
                >
                  <div>
                    <div className="flex items-center justify-between px-4 py-3 border-b border-sand-dark font-mono text-[9px] uppercase tracking-[0.2em]">
                      <span className="text-ink-subtle">
                        {product.category?.code ?? "01"} —{" "}
                        {product.category?.name ?? "Archive"}
                      </span>
                      <span
                        className={
                          totalStock > 0 ? "text-ink-muted" : "text-coral"
                        }
                      >
                        {totalStock > 0 ? `${totalStock} units` : "Sold out"}
                      </span>
                    </div>

                    <Link
                      href={`/products/${product.slug}`}
                      className="block relative aspect-[3/3.8] bg-obsidian overflow-hidden"
                    >
                      <Image
                        src={img}
                        alt={product.name}
                        fill
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    </Link>

                    <div className="p-5 space-y-2">
                      <div className="flex items-baseline justify-between gap-2">
                        <Link
                          href={`/products/${product.slug}`}
                          className="font-serif text-2xl text-ink group-hover:text-coral transition-colors"
                        >
                          {product.name}
                        </Link>
                        <span className="font-mono text-sm text-ink">
                          {formatCurrency(product.base_price_cents)}
                        </span>
                      </div>
                      <p className="text-xs text-ink-muted line-clamp-2 leading-relaxed">
                        {product.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 flex items-center justify-between gap-3 pt-2 border-t border-sand-dark/60">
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
                          className="w-3 h-3 rounded-full border border-ink/25"
                          style={{ backgroundColor: hex }}
                          title={key}
                        />
                      ))}
                    </div>

                    <Link href={`/products/${product.slug}`}>
                      <Button variant="primary" size="sm">
                        <span>Load in 3D</span>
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

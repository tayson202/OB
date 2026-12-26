"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import type { CategoryRecord, ProductWithDetails } from "@/types/database";
import { ProductStage } from "@/components/product/ProductStage";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/RevealText";
import { NewsletterForm } from "@/components/layout/NewsletterForm";
import { useGlobalSceneStore } from "@/engine/GlobalSceneManager";
import type { WorldEnvironment } from "@/engine/worldState";
import {
  ensureGsapRegistered,
  gsap,
  prefersReducedMotion,
} from "@/lib/animation/gsap";
import { useCartStore } from "@/lib/store/cart";
import { useUIStore } from "@/lib/store/ui";
import { cn, formatCurrency } from "@/lib/utils";

const LIGHTING_MOODS: {
  id: WorldEnvironment;
  code: string;
  title: string;
  subtitle: string;
}[] = [
  { id: "obsidian", code: "01", title: "Dusk Gallery", subtitle: "Balanced Cool Daylight" },
  { id: "chrome", code: "02", title: "Daylight Salon", subtitle: "Crisp Architectural Light" },
  { id: "atelier", code: "03", title: "Warm Travertine", subtitle: "Golden Afternoon Sun" },
  { id: "void", code: "04", title: "Evening Private", subtitle: "Low-Key Gallery Contrast" },
];

function isCutoutImage(url: string) {
  return url.includes("/images/product-");
}

export function HomeExperience({
  featuredProducts,
  categories,
}: {
  featuredProducts: ProductWithDetails[];
  categories: CategoryRecord[];
}) {
  const heroRef = useRef<HTMLElement>(null);
  const { activeEnvironment, setEnvironment } = useGlobalSceneStore();

  // Prioritize the 6 real uploaded garments first
  const coreProducts = useMemo(
    () => featuredProducts.slice(0, 6),
    [featuredProducts]
  );

  const [selectedProductId, setSelectedProductId] = useState(
    coreProducts[0]?.id ?? ""
  );
  const [selectedFinishKey, setSelectedFinishKey] = useState("");
  const [selectedSize, setSelectedSize] = useState("");

  const addItem = useCartStore((s) => s.addItem);
  const { openCart, pushToast } = useUIStore();

  const activeProduct = useMemo(
    () =>
      coreProducts.find((p) => p.id === selectedProductId) ??
      coreProducts[0] ??
      null,
    [coreProducts, selectedProductId]
  );

  const uniqueFinishes = useMemo(() => {
    if (!activeProduct) return [];
    const seen = new Map<
      string,
      {
        finish_key: string;
        color_name: string;
        color_hex: string;
        material_params: ProductWithDetails["variants"][number]["material_params"];
      }
    >();
    for (const v of activeProduct.variants) {
      if (!seen.has(v.finish_key)) {
        seen.set(v.finish_key, {
          finish_key: v.finish_key,
          color_name: v.color_name,
          color_hex: v.color_hex,
          material_params: v.material_params,
        });
      }
    }
    return Array.from(seen.values());
  }, [activeProduct]);

  const activeFinish = useMemo(
    () =>
      uniqueFinishes.find((f) => f.finish_key === selectedFinishKey) ??
      uniqueFinishes.find(
        (f) => f.finish_key === activeProduct?.default_finish
      ) ??
      uniqueFinishes[0] ??
      null,
    [uniqueFinishes, selectedFinishKey, activeProduct?.default_finish]
  );

  const sizesForFinish = useMemo(() => {
    if (!activeProduct || !activeFinish) return [];
    return activeProduct.variants.filter(
      (v) => v.finish_key === activeFinish.finish_key
    );
  }, [activeProduct, activeFinish]);

  const activeVariant = useMemo(
    () =>
      sizesForFinish.find((v) => v.size === selectedSize) ??
      sizesForFinish.find((v) => v.stock_quantity > 0) ??
      sizesForFinish[0] ??
      null,
    [sizesForFinish, selectedSize]
  );

  const unitPriceCents =
    activeVariant?.price_override_cents ?? activeProduct?.base_price_cents ?? 0;

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || prefersReducedMotion()) return;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-hero-stagger]",
        { opacity: 0, y: 22 },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          stagger: 0.08,
          ease: "power3.out",
        }
      );
    }, hero);

    return () => ctx.revert();
  }, []);

  function handleAddToBag() {
    if (!activeProduct || !activeVariant || activeVariant.stock_quantity <= 0)
      return;

    const image =
      activeProduct.images.find(
        (i) => i.finish_key === activeVariant.finish_key
      )?.url ??
      activeProduct.images.find((i) => i.is_primary)?.url ??
      activeProduct.images[0]?.url ??
      "/images/product-burgundy-hoodie.webp";

    addItem({
      variantId: activeVariant.id,
      productId: activeProduct.id,
      slug: activeProduct.slug,
      name: activeProduct.name,
      sku: activeVariant.sku,
      colorName: activeVariant.color_name,
      colorHex: activeVariant.color_hex,
      finishKey: activeVariant.finish_key,
      size: activeVariant.size,
      unitPriceCents,
      maxStock: activeVariant.stock_quantity,
      imageUrl: image,
      modelArchetype: activeProduct.model_archetype,
    });

    pushToast({
      title: "Added to Bag",
      description: `${activeProduct.name} — ${activeVariant.color_name} (${activeVariant.size})`,
      tone: "accent",
    });
    openCart();
  }

  return (
    <>
      {/* ============================================================
          1. PHOTOREALISTIC FLAGSHIP HERO
          Real Boutique Architectural Backdrop + Actual Uploaded Garment
          ============================================================ */}
      <section
        ref={heroRef}
        className="relative min-h-[100svh] flex flex-col justify-center pt-24 pb-16"
      >
        <div className="khora-container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Editorial Column */}
          <div className="lg:col-span-6 space-y-7">
            <div data-hero-stagger>
              <SectionLabel tone="dark">
                Autumn / Winter 26 — Paris Flagship
              </SectionLabel>
            </div>

            <h1
              data-hero-stagger
              className="font-serif text-[clamp(3.2rem,6vw,5.6rem)] leading-[0.95] tracking-[-0.02em] text-alabaster drop-shadow-[0_4px_28px_rgba(0,0,0,0.45)]"
            >
              Everyday form,
              <br />
              <em className="italic font-light text-alabaster/90">tailored</em>{" "}
              with
              <br />
              restraint.
            </h1>

            <p
              data-hero-stagger
              className="text-sm sm:text-base text-alabaster/80 leading-relaxed max-w-md font-light drop-shadow"
            >
              Heavyweight cotton fleece, technical stretch cargo twill, and
              sculpted base layers — presented with true studio photography and
              real GLB 3D inspection wherever available.
            </p>

            <div
              data-hero-stagger
              className="flex flex-wrap items-center gap-3 pt-1"
            >
              <Link href="/collections">
                <Button variant="coral" size="lg">
                  <span>Shop Collection</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Button
                variant="outline-light"
                size="lg"
                onClick={() =>
                  document
                    .getElementById("studio")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
              >
                <span>Inspect Featured Piece</span>
              </Button>
            </div>

            {/* Subtle Lighting Atmosphere Controls */}
            <div data-hero-stagger className="pt-6 space-y-2.5">
              <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-alabaster/55">
                Showroom Lighting
              </p>
              <div className="flex flex-wrap gap-2">
                {LIGHTING_MOODS.map((mood) => (
                  <button
                    key={mood.id}
                    onClick={() => setEnvironment(mood.id)}
                    className={cn(
                      "px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.18em] border transition-colors cursor-pointer",
                      activeEnvironment === mood.id
                        ? "bg-alabaster text-obsidian border-alabaster"
                        : "bg-obsidian/40 backdrop-blur-md text-alabaster/75 border-alabaster/20 hover:border-alabaster/50"
                    )}
                  >
                    {mood.title}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Real Product Stage — Actual Uploaded Photography (Zero Fake 3D Meshes) */}
          <div className="lg:col-span-6">
            {activeProduct && (
              <div className="max-w-[520px] mx-auto lg:ml-auto space-y-3">
                <div className="aspect-[4/4.6] w-full shadow-[0_32px_90px_rgba(0,0,0,0.45)]">
                  <ProductStage
                    name={activeProduct.name}
                    modelUrl={activeProduct.model_url}
                    images={activeProduct.images}
                    finishKey={activeFinish?.finish_key}
                    colorHex={activeFinish?.color_hex}
                    materialParams={activeFinish?.material_params}
                  />
                </div>

                {/* Quick switcher across all 6 uploaded products */}
                <div className="khora-glass p-2 grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                  {coreProducts.map((p) => {
                    const thumb =
                      p.images.find((i) => i.is_primary)?.url ??
                      p.images[0]?.url ??
                      "/images/product-burgundy-hoodie.webp";
                    const active = activeProduct.id === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        title={p.name}
                        onClick={() => {
                          setSelectedProductId(p.id);
                          setSelectedFinishKey("");
                          setSelectedSize("");
                        }}
                        className={cn(
                          "relative aspect-square bg-[#f6f4f0] overflow-hidden border transition-all cursor-pointer",
                          active
                            ? "border-coral ring-1 ring-coral"
                            : "border-transparent opacity-70 hover:opacity-100"
                        )}
                      >
                        <Image
                          src={thumb}
                          alt={p.name}
                          fill
                          sizes="80px"
                          className="object-contain p-1"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ============================================================
          2. REAL PRODUCT COLLECTION GRID (EXACT UPLOADED GARMENTS)
          ============================================================ */}
      <section className="py-24">
        <div className="khora-container space-y-12">
          <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-alabaster/15 pb-8">
            <div className="space-y-2.5">
              <SectionLabel index="01" tone="dark">
                Core Drop · {coreProducts.length} Pieces
              </SectionLabel>
              <h2 className="font-serif text-4xl sm:text-5xl text-alabaster">
                Real Collection
              </h2>
            </div>
            <Link
              href="/collections"
              className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-alabaster hover:text-coral transition-colors"
            >
              <span>View All ({categories.length} Capsules)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {coreProducts.map((product, idx) => {
              const img =
                product.images.find((i) => i.is_primary)?.url ??
                product.images[0]?.url ??
                "/images/product-burgundy-hoodie.webp";
              const cutout = isCutoutImage(img);
              return (
                <Reveal key={product.id} delay={idx * 0.05}>
                  <Link
                    href={`/products/${product.slug}`}
                    className="group block khora-glass-strong overflow-hidden transition-all hover:border-coral"
                  >
                    <div
                      className={cn(
                        "relative aspect-[4/4.6] overflow-hidden",
                        cutout ? "bg-[#f6f4f0]" : "bg-obsidian"
                      )}
                    >
                      <Image
                        src={img}
                        alt={product.name}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className={cn(
                          "transition-transform duration-700 ease-out group-hover:scale-105",
                          cutout ? "object-contain p-7" : "object-cover"
                        )}
                      />
                      <span className="absolute top-3 left-3 px-2.5 py-1 bg-white/90 text-[#111318] font-mono text-[8px] uppercase tracking-[0.2em]">
                        {product.model_url ? "Interactive 3D GLB" : "Studio Photo"}
                      </span>
                    </div>

                    <div className="p-5 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-alabaster/50">
                          {product.sku} · {product.gsm_weight}
                        </p>
                        <h3 className="font-serif text-2xl text-alabaster group-hover:text-coral transition-colors mt-0.5 truncate">
                          {product.name}
                        </h3>
                        <p className="text-xs text-alabaster/65 mt-1 truncate">
                          {product.subtitle}
                        </p>
                      </div>
                      <span className="font-mono text-sm text-alabaster shrink-0 pt-1">
                        {formatCurrency(product.base_price_cents)}
                      </span>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================================================
          3. INTERACTIVE FEATURED GARMENT INSPECTOR (#studio)
          ============================================================ */}
      {activeProduct && (
        <section id="studio" className="py-24 scroll-mt-16">
          <div className="khora-container">
            <div className="grid grid-cols-1 lg:grid-cols-12 khora-glass-strong overflow-hidden">
              <div className="lg:col-span-7 h-[460px] sm:h-[580px] lg:h-[640px]">
                <ProductStage
                  name={activeProduct.name}
                  modelUrl={activeProduct.model_url}
                  images={activeProduct.images}
                  finishKey={activeFinish?.finish_key}
                  colorHex={activeFinish?.color_hex}
                  materialParams={activeFinish?.material_params}
                />
              </div>

              <div className="lg:col-span-5 p-7 sm:p-10 flex flex-col justify-between space-y-6">
                <div className="space-y-5">
                  <div className="border-b border-alabaster/12 pb-5 space-y-2">
                    <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-coral">
                      Featured Inspection · {activeProduct.sku}
                    </p>
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="font-serif text-3xl sm:text-4xl text-alabaster leading-tight">
                        {activeProduct.name}
                      </h2>
                      <span className="font-mono text-lg text-alabaster shrink-0 pt-1">
                        {formatCurrency(unitPriceCents, activeProduct.currency)}
                      </span>
                    </div>
                    <p className="text-xs text-alabaster/60">
                      {activeProduct.subtitle}
                    </p>
                  </div>

                  <p className="text-sm text-alabaster/75 leading-relaxed">
                    {activeProduct.description}
                  </p>

                  {/* Actual colors */}
                  <div className="space-y-2.5">
                    <div className="flex justify-between font-mono text-[9px] uppercase tracking-[0.2em]">
                      <span className="text-alabaster/50">Color</span>
                      <span className="text-alabaster">
                        {activeFinish?.color_name}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {uniqueFinishes.map((f) => {
                        const selected =
                          activeFinish?.finish_key === f.finish_key;
                        return (
                          <button
                            key={f.finish_key}
                            onClick={() => {
                              setSelectedFinishKey(f.finish_key);
                              const match = activeProduct.variants.filter(
                                (v) => v.finish_key === f.finish_key
                              );
                              const stock = match.find(
                                (v) => v.stock_quantity > 0
                              );
                              setSelectedSize(
                                stock?.size ?? match[0]?.size ?? ""
                              );
                            }}
                            className={cn(
                              "inline-flex items-center gap-2 px-3 py-2 border font-mono text-[9px] uppercase tracking-[0.16em] cursor-pointer",
                              selected
                                ? "border-coral bg-alabaster/12 text-alabaster"
                                : "border-alabaster/15 text-alabaster/65 hover:border-alabaster/40"
                            )}
                          >
                            <span
                              className="w-2.5 h-2.5 rounded-full border border-alabaster/40"
                              style={{ backgroundColor: f.color_hex }}
                            />
                            <span>{f.color_name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Sizes */}
                  <div className="space-y-2.5">
                    <div className="flex justify-between font-mono text-[9px] uppercase tracking-[0.2em]">
                      <span className="text-alabaster/50">Size</span>
                      <span className="text-alabaster/70">
                        {activeVariant && activeVariant.stock_quantity > 0
                          ? `${activeVariant.stock_quantity} in stock`
                          : "Out of stock"}
                      </span>
                    </div>
                    <div className="grid grid-cols-5 gap-2">
                      {sizesForFinish.map((v) => {
                        const selected = activeVariant?.id === v.id;
                        const out = v.stock_quantity <= 0;
                        return (
                          <button
                            key={v.id}
                            disabled={out}
                            onClick={() => setSelectedSize(v.size)}
                            className={cn(
                              "h-10 font-mono text-[10px] uppercase border cursor-pointer disabled:opacity-30 disabled:line-through",
                              selected
                                ? "bg-alabaster text-obsidian border-alabaster"
                                : "bg-transparent text-alabaster border-alabaster/20 hover:border-alabaster/60"
                            )}
                          >
                            {v.size}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="space-y-3 pt-4">
                  <Button
                    variant="coral"
                    size="lg"
                    className="w-full"
                    disabled={!activeVariant || activeVariant.stock_quantity <= 0}
                    onClick={handleAddToBag}
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>
                      Add to Bag —{" "}
                      {formatCurrency(unitPriceCents, activeProduct.currency)}
                    </span>
                  </Button>

                  <Link
                    href={`/products/${activeProduct.slug}`}
                    className="flex items-center justify-center gap-1.5 py-2 font-mono text-[9px] uppercase tracking-[0.2em] text-alabaster/65 hover:text-coral transition-colors"
                  >
                    <span>Open Full Product Sheet</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>

                  <div className="flex items-center justify-center gap-4 font-mono text-[9px] uppercase tracking-[0.16em] text-alabaster/50">
                    <span className="inline-flex items-center gap-1">
                      <Check className="w-3 h-3 text-coral" /> Cash on Delivery
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-coral" /> Authentic Garment Photos
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ============================================================
          4. ATELIER STORY & PRIVATE DISPATCH
          ============================================================ */}
      <section className="py-24">
        <div className="khora-container grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 khora-glass-strong overflow-hidden grid grid-cols-1 md:grid-cols-2">
            <div className="relative min-h-[260px]">
              <Image
                src="/images/atelier-hero.jpg"
                alt="KHORA atelier tailoring table"
                fill
                className="object-cover"
              />
            </div>
            <div className="p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <SectionLabel tone="dark">Atelier</SectionLabel>
                <h2 className="font-serif text-3xl sm:text-4xl text-alabaster leading-tight">
                  Material honesty, tailored form.
                </h2>
                <p className="text-xs sm:text-sm text-alabaster/70 leading-relaxed">
                  Every garment is photographed cleanly so what arrives in your
                  box matches every fold, seam, and color on screen.
                </p>
              </div>
              <Link href="/atelier">
                <Button variant="outline-light" size="sm">
                  <span>Read Story</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 khora-glass-strong p-8 sm:p-10 flex flex-col justify-center space-y-5">
            <SectionLabel tone="dark">Private Dispatch</SectionLabel>
            <h3 className="font-serif text-3xl text-alabaster leading-tight">
              First access to restocks and seasonal drops.
            </h3>
            <p className="text-xs text-alabaster/65 leading-relaxed">
              Join our private list for release invitations and boutique viewing
              dates.
            </p>
            <NewsletterForm source="homepage" tone="dark" />
          </div>
        </div>
      </section>
    </>
  );
}

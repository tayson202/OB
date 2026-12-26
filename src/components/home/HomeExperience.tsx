"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  Check,
  Move3d,
  RotateCw,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import type { CategoryRecord, ProductWithDetails } from "@/types/database";
import { Preloader } from "@/components/three/Preloader";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/RevealText";
import { NewsletterForm } from "@/components/layout/NewsletterForm";
import { useGlobalSceneStore } from "@/engine/GlobalSceneManager";
import { worldStateRef, type WorldEnvironment } from "@/engine/worldState";
import {
  ensureGsapRegistered,
  gsap,
  prefersReducedMotion,
} from "@/lib/animation/gsap";
import { useCartStore } from "@/lib/store/cart";
import { useUIStore } from "@/lib/store/ui";
import { cn, formatCurrency } from "@/lib/utils";

const WORLD_CHAMBERS: {
  id: WorldEnvironment;
  code: string;
  title: string;
  subtitle: string;
  description: string;
}[] = [
  {
    id: "obsidian",
    code: "01",
    title: "Obsidian Monolith",
    subtitle: "420 GSM Bonded Wool",
    description:
      "Deep architectural navy & chiaroscuro shafts accentuating dense twill weave.",
  },
  {
    id: "chrome",
    code: "02",
    title: "Liquid Chrome",
    subtitle: "3L Metallic Membrane",
    description:
      "Cool high-contrast reflections engineered for vapor-metallized technical shells.",
  },
  {
    id: "atelier",
    code: "03",
    title: "Atelier Salon",
    subtitle: "Warm Travertine Light",
    description:
      "Amber skylight illumination mirroring our Paris & Tokyo private viewing chambers.",
  },
  {
    id: "void",
    code: "04",
    title: "Void Horizon",
    subtitle: "Zero-Reflection Abyss",
    description:
      "Ultra-minimal nocturnal mood built for architectural silhouettes and coral light.",
  },
];

export function HomeExperience({
  featuredProducts,
  categories,
}: {
  featuredProducts: ProductWithDetails[];
  categories: CategoryRecord[];
}) {
  const heroRef = useRef<HTMLElement>(null);
  const {
    activeEnvironment,
    activeProduct: worldProduct,
    turntableDeg,
    autoRotate,
    setEnvironment,
    setActiveProduct,
    setTurntableDeg,
    setAutoRotate,
    triggerTransition,
  } = useGlobalSceneStore();

  const [selectedProductId, setSelectedProductId] = useState(
    featuredProducts[0]?.id ?? ""
  );
  const [selectedFinishKey, setSelectedFinishKey] = useState("");
  const [selectedSize, setSelectedSize] = useState("");

  const addItem = useCartStore((s) => s.addItem);
  const { openCart, pushToast } = useUIStore();

  const activeProduct = useMemo(
    () =>
      featuredProducts.find((p) => p.id === selectedProductId) ??
      featuredProducts[0] ??
      null,
    [featuredProducts, selectedProductId]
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

  // Sync active product & finish into the global WebGL world
  useEffect(() => {
    if (!activeProduct) return;
    setActiveProduct({
      id: activeProduct.id,
      slug: activeProduct.slug,
      name: activeProduct.name,
      archetype: activeProduct.model_archetype,
      finishKey: activeFinish?.finish_key ?? activeProduct.default_finish,
      colorHex: activeFinish?.color_hex,
      modelUrl: activeProduct.model_url,
      materialParams: activeFinish?.material_params,
    });
  }, [
    activeProduct,
    activeFinish,
    setActiveProduct,
  ]);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || prefersReducedMotion()) return;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-hero-stagger]",
        { opacity: 0, y: 26 },
        {
          opacity: 1,
          y: 0,
          duration: 0.95,
          stagger: 0.1,
          delay: 0.25,
          ease: "power3.out",
        }
      );
    }, hero);

    return () => ctx.revert();
  }, []);

  function scrollToSection(id: string) {
    triggerTransition(0.7);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  }

  function handleAddToBag() {
    if (!activeProduct || !activeVariant || activeVariant.stock_quantity <= 0)
      return;

    const image =
      activeProduct.images.find(
        (i) => i.finish_key === activeVariant.finish_key
      )?.url ??
      activeProduct.images.find((i) => i.is_primary)?.url ??
      activeProduct.images[0]?.url ??
      "/images/capsule-obsidian.jpg";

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
      <Preloader />

      {/* ============================================================
          CHAMBER 01 — HERO ATRIUM (Transparent spatial waypoint)
          ============================================================ */}
      <section
        ref={heroRef}
        className="relative min-h-[100svh] flex flex-col justify-between pt-28 pb-10 px-0 pointer-events-none"
      >
        <div className="khora-container flex-1 grid grid-cols-1 lg:grid-cols-12 items-center gap-10">
          <div className="lg:col-span-6 space-y-7 pointer-events-auto">
            <div data-hero-stagger>
              <SectionLabel tone="dark">
                Autumn / Winter 26 — Real-Time 3D Flagship
              </SectionLabel>
            </div>

            <h1
              data-hero-stagger
              className="font-serif text-[clamp(3.3rem,6.8vw,6.2rem)] leading-[0.92] tracking-[-0.02em] text-alabaster drop-shadow-[0_10px_40px_rgba(0,0,0,0.65)]"
            >
              Silhouettes that
              <br />
              move <em className="italic font-light text-alabaster/90">like</em>
              <br />
              architecture.
            </h1>

            <p
              data-hero-stagger
              className="text-sm sm:text-base text-alabaster/72 leading-relaxed max-w-md font-light drop-shadow"
            >
              Scroll to fly continuously through a connected 3D fashion
              universe — from the Atrium to the glowing Shader Portal, live
              Studio Chamber, and Capsule Sanctuary.
            </p>

            <div
              data-hero-stagger
              className="flex flex-wrap items-center gap-3.5 pt-2"
            >
              <Button
                variant="coral"
                size="lg"
                onClick={() => scrollToSection("studio")}
              >
                <Box className="w-4 h-4" />
                <span>Enter 3D Studio</span>
              </Button>
              <Link href="/collections">
                <Button variant="outline-light" size="lg">
                  <span>Capsule Sanctuary</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>

          {/* Right side stays OPEN so the colossal 3D garment inside the global Canvas breathes freely */}
          <div
            className="hidden lg:flex lg:col-span-6 flex-col items-end justify-end h-full min-h-[380px] pointer-events-auto cursor-grab active:cursor-grabbing"
            onPointerDown={(e) => {
              worldStateRef.isDragging = true;
              worldStateRef.lastPointerX = e.clientX;
              setAutoRotate(false);
            }}
          >
            <div className="khora-glass-soft px-3.5 py-2 inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.22em] text-alabaster/75">
              <Move3d className="w-3.5 h-3.5 text-coral" />
              <span>Drag to Orbit · Scroll to Fly Through World</span>
            </div>
          </div>
        </div>

        {/* Bottom Spatial Model Switcher Bar */}
        <div className="khora-container pt-10 pointer-events-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="grid grid-cols-3 gap-6 sm:gap-10 khora-glass-soft px-6 py-4">
            <div>
              <p className="font-serif text-2xl sm:text-3xl text-alabaster">1:1</p>
              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-alabaster/55">
                Digital Twin
              </p>
            </div>
            <div>
              <p className="font-serif text-2xl sm:text-3xl text-alabaster">0%</p>
              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-alabaster/55">
                Sample Waste
              </p>
            </div>
            <div>
              <p className="font-serif text-2xl sm:text-3xl text-alabaster">360°</p>
              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-alabaster/55">
                WebGL World
              </p>
            </div>
          </div>

          <div className="khora-glass p-2.5 flex flex-wrap gap-2">
            {featuredProducts.slice(0, 6).map((p) => {
              const active = worldProduct.slug === p.slug;
              return (
                <button
                  key={p.id}
                  onClick={() => {
                    setSelectedProductId(p.id);
                    setSelectedFinishKey("");
                    setSelectedSize("");
                    setTurntableDeg(0);
                    setAutoRotate(true);
                  }}
                  className={cn(
                    "px-3 py-2 text-left border transition-all cursor-pointer",
                    active
                      ? "border-coral bg-coral/15 text-alabaster"
                      : "border-alabaster/10 text-alabaster/65 hover:border-alabaster/35 hover:text-alabaster"
                  )}
                >
                  <p className="font-serif text-sm leading-none">{p.name}</p>
                  <p className="font-mono text-[8px] uppercase tracking-[0.18em] opacity-65 mt-1">
                    {formatCurrency(p.base_price_cents)}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================================================
          CHAMBER 02 — PORTAL WORLDS (Framed around glowing 3D Shader Portal)
          ============================================================ */}
      <section className="relative min-h-[105svh] flex flex-col justify-center py-28">
        <div className="khora-container space-y-12">
          <Reveal className="max-w-xl space-y-4">
            <SectionLabel index="01" tone="dark">
              Shader Portal Gate
            </SectionLabel>
            <h2 className="font-serif text-5xl sm:text-6xl text-alabaster leading-[0.98] drop-shadow">
              Shift the entire
              <br />
              <em className="italic font-light">atmosphere.</em>
            </h2>
            <p className="text-sm text-alabaster/70 leading-relaxed">
              Select a spatial lighting realm to transform the sky shader,
              volumetric beams, reflections, and floor glow across all five
              connected chambers in real time.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {WORLD_CHAMBERS.map((env, idx) => {
              const selected = activeEnvironment === env.id;
              return (
                <Reveal key={env.id} delay={idx * 0.06}>
                  <button
                    onClick={() => setEnvironment(env.id)}
                    className={cn(
                      "w-full text-left p-6 transition-all cursor-pointer h-full flex flex-col justify-between gap-6",
                      selected
                        ? "khora-glass-strong border-coral ring-1 ring-coral/60"
                        : "khora-glass hover:border-alabaster/35"
                    )}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.22em]">
                        <span className="text-coral">Realm {env.code}</span>
                        {selected && (
                          <span className="inline-flex items-center gap-1 text-alabaster">
                            <span className="w-1.5 h-1.5 rounded-full bg-coral animate-pulse" />
                            Active
                          </span>
                        )}
                      </div>
                      <h3 className="font-serif text-2xl text-alabaster">
                        {env.title}
                      </h3>
                      <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-alabaster/50">
                        {env.subtitle}
                      </p>
                    </div>
                    <p className="text-xs text-alabaster/70 leading-relaxed">
                      {env.description}
                    </p>
                  </button>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================================================
          CHAMBER 03 — LIVE 3D STUDIO INSPECTOR (#studio)
          Open left viewport drags the real 3D garment behind!
          ============================================================ */}
      <section
        id="studio"
        className="relative min-h-[110svh] flex items-center py-28 scroll-mt-10"
      >
        <div className="khora-container grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Open Interactive Drag Zone over the 3D Garment in Chamber 03 */}
          <div
            className="lg:col-span-7 min-h-[300px] lg:min-h-[600px] flex flex-col justify-between cursor-grab active:cursor-grabbing"
            onPointerDown={(e) => {
              worldStateRef.isDragging = true;
              worldStateRef.lastPointerX = e.clientX;
              setAutoRotate(false);
            }}
          >
            <div className="flex items-center gap-3">
              <span className="khora-glass-soft px-3.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.22em] text-alabaster/80">
                Chamber 03 · Interactive Atelier Stage
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setAutoRotate(!autoRotate);
                }}
                className="khora-glass-soft px-3 py-1.5 inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-alabaster cursor-pointer hover:border-coral"
              >
                <RotateCw className="w-3 h-3 text-coral" />
                <span>{autoRotate ? "Orbit On" : "Paused"}</span>
              </button>
            </div>

            <div className="khora-glass-soft px-4 py-3 flex items-center gap-4 max-w-md mt-auto">
              <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-alabaster/60 shrink-0">
                Turntable
              </span>
              <input
                type="range"
                min={0}
                max={360}
                value={turntableDeg}
                aria-label="Rotate 3D garment turntable"
                onChange={(e) => {
                  setAutoRotate(false);
                  setTurntableDeg(Number(e.target.value));
                }}
                onPointerDown={(e) => e.stopPropagation()}
                className="khora-slider"
              />
              <span className="font-mono text-[10px] text-alabaster w-9 text-right shrink-0">
                {turntableDeg}°
              </span>
            </div>
          </div>

          {/* Right Translucent Glass Configurator Panel */}
          {activeProduct && (
            <div className="lg:col-span-5 khora-glass-strong p-6 sm:p-8 space-y-6">
              <div className="flex items-start justify-between gap-4 border-b border-alabaster/12 pb-5">
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-coral mb-1.5">
                    {activeProduct.category?.name ?? "Archive"} ·{" "}
                    {activeProduct.sku}
                  </p>
                  <h2 className="font-serif text-3xl sm:text-4xl text-alabaster leading-tight">
                    {activeProduct.name}
                  </h2>
                  <p className="text-xs text-alabaster/60 mt-1">
                    {activeProduct.subtitle}
                  </p>
                </div>
                <p className="font-mono text-lg text-alabaster font-medium shrink-0">
                  {formatCurrency(unitPriceCents, activeProduct.currency)}
                </p>
              </div>

              <p className="text-xs sm:text-sm text-alabaster/72 leading-relaxed">
                {activeProduct.description}
              </p>

              {/* Silhouette Switcher */}
              <div className="flex flex-wrap gap-1.5">
                {featuredProducts.slice(0, 6).map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      setSelectedProductId(p.id);
                      setSelectedFinishKey("");
                      setSelectedSize("");
                    }}
                    className={cn(
                      "px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.16em] border cursor-pointer transition-colors",
                      activeProduct.id === p.id
                        ? "border-coral bg-coral text-alabaster"
                        : "border-alabaster/15 text-alabaster/65 hover:text-alabaster"
                    )}
                  >
                    {p.name.split(" ")[0]}
                  </button>
                ))}
              </div>

              {/* Finish Swatches */}
              <div className="space-y-2.5">
                <div className="flex justify-between font-mono text-[9px] uppercase tracking-[0.2em]">
                  <span className="text-alabaster/50">Material &amp; Finish</span>
                  <span className="text-alabaster">
                    {activeFinish?.color_name}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {uniqueFinishes.map((f) => {
                    const selected = activeFinish?.finish_key === f.finish_key;
                    return (
                      <button
                        key={f.finish_key}
                        onClick={() => {
                          setSelectedFinishKey(f.finish_key);
                          const match = activeProduct.variants.filter(
                            (v) => v.finish_key === f.finish_key
                          );
                          const stock = match.find((v) => v.stock_quantity > 0);
                          setSelectedSize(stock?.size ?? match[0]?.size ?? "");
                        }}
                        className={cn(
                          "inline-flex items-center gap-2 px-3 py-2 border font-mono text-[9px] uppercase tracking-[0.16em] cursor-pointer transition-all",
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

              {/* Size Selector */}
              <div className="space-y-2.5">
                <div className="flex justify-between font-mono text-[9px] uppercase tracking-[0.2em]">
                  <span className="text-alabaster/50">Select Size</span>
                  <span className="text-alabaster/70">
                    {activeVariant && activeVariant.stock_quantity > 0
                      ? `${activeVariant.stock_quantity} in atelier`
                      : "Sold out"}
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

              <div className="space-y-2.5 pt-2">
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
                  className="flex items-center justify-center gap-1.5 py-2 font-mono text-[9px] uppercase tracking-[0.22em] text-alabaster/65 hover:text-coral transition-colors"
                >
                  <span>Full 3D Focus Mode</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="flex items-center justify-center gap-4 font-mono text-[9px] uppercase tracking-[0.16em] text-alabaster/50">
                <span className="inline-flex items-center gap-1">
                  <Check className="w-3 h-3 text-coral" /> Cash on Delivery
                </span>
                <span className="inline-flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-coral" /> Edition of{" "}
                  {activeProduct.edition_size ?? 50}
                </span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ============================================================
          CHAMBER 04 — CAPSULE SANCTUARY (4 Live 3D Garments Vista)
          ============================================================ */}
      <section className="relative min-h-[110svh] flex flex-col justify-between py-28">
        <div className="khora-container flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-3">
            <SectionLabel index="03" tone="dark">
              Capsule Sanctuary
            </SectionLabel>
            <h2 className="font-serif text-5xl sm:text-6xl text-alabaster leading-[0.98]">
              Hoodies, Pants, Shirts &amp; Outerwear
            </h2>
          </div>
          <Link href="/collections">
            <Button variant="outline-light" size="md">
              <span>Explore Full Gallery ({categories.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>

        {/* Center stays wide open so all 4 live 3D garments shimmer on their pedestals */}
        <div className="h-44 sm:h-64" />

        <div className="khora-container grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {featuredProducts.slice(0, 6).map((product) => {
            const img =
              product.images.find((i) => i.is_primary)?.url ??
              product.images[0]?.url ??
              "/images/capsule-obsidian.jpg";
            return (
              <Link
                key={product.id}
                href={`/products/${product.slug}`}
                className="group khora-glass p-4 flex items-center gap-4 hover:border-coral transition-colors"
              >
                <div className="relative w-14 h-20 bg-obsidian shrink-0 overflow-hidden border border-alabaster/10">
                  <Image
                    src={img}
                    alt={product.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[8px] uppercase tracking-[0.2em] text-coral">
                    {product.category?.code ?? "01"} · {product.gsm_weight}
                  </p>
                  <p className="font-serif text-xl text-alabaster truncate">
                    {product.name}
                  </p>
                  <p className="font-mono text-[10px] text-alabaster/65 mt-1 flex items-center justify-between">
                    <span>{formatCurrency(product.base_price_cents)}</span>
                    <ArrowUpRight className="w-3 h-3 text-coral" />
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ============================================================
          CHAMBER 05 — HORIZON CATHEDRAL & DISPATCH
          ============================================================ */}
      <section className="relative min-h-[95svh] flex items-center py-28">
        <div className="khora-container grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <Reveal className="lg:col-span-6 khora-glass p-8 sm:p-12 space-y-6">
            <SectionLabel tone="dark">Horizon Cathedral · Atelier</SectionLabel>
            <h2 className="font-serif text-4xl sm:text-5xl text-alabaster leading-[1.02]">
              Zero Waste.
              <br />
              <em className="italic font-light text-alabaster/90">
                Physical Precision.
              </em>
            </h2>
            <p className="text-sm text-alabaster/72 leading-relaxed max-w-md">
              Every silhouette exists as a physically simulated digital twin
              inside this WebGL world before a single bolt of Japanese wool is
              cut in our Paris atelier.
            </p>
            <div className="pt-4 flex flex-wrap gap-3">
              <Link href="/atelier">
                <Button variant="outline-light" size="md">
                  <span>Read Atelier Monograph</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-5 lg:col-start-8 khora-glass-strong p-8 sm:p-10 space-y-5">
            <SectionLabel tone="dark">Private Dispatch</SectionLabel>
            <h3 className="font-serif text-3xl text-alabaster leading-tight">
              Acquire numbered editions before public release.
            </h3>
            <p className="text-xs text-alabaster/65 leading-relaxed">
              Receive private salon links, 3D lookbook portals, and restock
              invitations.
            </p>
            <NewsletterForm source="homepage" tone="dark" />
          </Reveal>
        </div>
      </section>
    </>
  );
}

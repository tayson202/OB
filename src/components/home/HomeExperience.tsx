"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  Check,
  RotateCw,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import type { CategoryRecord, ProductWithDetails } from "@/types/database";
import { LazyGarmentScene } from "@/components/three/LazyGarmentScene";
import type { CameraAngle } from "@/components/three/GarmentScene";
import type { EnvironmentMode } from "@/components/three/materialPresets";
import { Preloader } from "@/components/three/Preloader";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/RevealText";
import { NewsletterForm } from "@/components/layout/NewsletterForm";
import {
  ensureGsapRegistered,
  gsap,
  prefersReducedMotion,
} from "@/lib/animation/gsap";
import { useCartStore } from "@/lib/store/cart";
import { useUIStore } from "@/lib/store/ui";
import { cn, formatCurrency } from "@/lib/utils";

const SEASONAL_ENVIRONMENTS: {
  id: EnvironmentMode;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  piecesLabel: string;
}[] = [
  {
    id: "obsidian",
    code: "01",
    title: "Obsidian Monolith",
    subtitle: "420 GSM Bonded Wool",
    description:
      "Chiaroscuro architectural darkness revealing matte wool twill weave and titanium hardware.",
    image: "/images/capsule-obsidian.jpg",
    piecesLabel: "14 PIECES",
  },
  {
    id: "chrome",
    code: "02",
    title: "Liquid Chrome",
    subtitle: "3L Metallic Membrane",
    description:
      "Cool high-contrast specular reflections engineered for vapor-metallized technical shells.",
    image: "/images/capsule-chrome.jpg",
    piecesLabel: "09 PIECES",
  },
  {
    id: "atelier",
    code: "03",
    title: "Atelier Archive",
    subtitle: "Warm Travertine Salon",
    description:
      "Galleries drenched in warm skylight modeling our Paris and Tokyo physical viewing rooms.",
    image: "/images/capsule-kinetic.jpg",
    piecesLabel: "11 PIECES",
  },
];

const CAMERA_ANGLES: { key: CameraAngle; label: string }[] = [
  { key: "hero", label: "3/4" },
  { key: "front", label: "Front" },
  { key: "side", label: "Side" },
  { key: "back", label: "Back" },
  { key: "detail", label: "Detail" },
];

export function HomeExperience({
  featuredProducts,
  categories,
}: {
  featuredProducts: ProductWithDetails[];
  categories: CategoryRecord[];
}) {
  const heroRef = useRef<HTMLElement>(null);
  const [heroScroll, setHeroScroll] = useState(0);
  const [heroProductIdx, setHeroProductIdx] = useState(0);

  // Studio inspector state
  const [environment, setEnvironment] = useState<EnvironmentMode>("obsidian");
  const [activeProductId, setActiveProductId] = useState(
    featuredProducts[0]?.id ?? ""
  );
  const [cameraAngle, setCameraAngle] = useState<CameraAngle>("hero");
  const [rotationDeg, setRotationDeg] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);

  const addItem = useCartStore((s) => s.addItem);
  const { openCart, pushToast } = useUIStore();

  const heroProduct =
    featuredProducts[heroProductIdx] ?? featuredProducts[0] ?? null;

  const activeProduct = useMemo(
    () =>
      featuredProducts.find((p) => p.id === activeProductId) ??
      featuredProducts[0] ??
      null,
    [featuredProducts, activeProductId]
  );

  // Finish & size selection synced with activeProduct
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

  const [selectedFinishKey, setSelectedFinishKey] = useState<string>("");
  const [selectedSize, setSelectedSize] = useState<string>("");

  const activeFinish = useMemo(
    () =>
      uniqueFinishes.find((f) => f.finish_key === selectedFinishKey) ??
      uniqueFinishes.find((f) => f.finish_key === activeProduct?.default_finish) ??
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

  const unitPriceCents = activeVariant?.price_override_cents ?? activeProduct?.base_price_cents ?? 0;

  // GSAP Hero entrance + ScrollTrigger camera scrub
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || prefersReducedMotion()) return;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-hero-stagger]",
        { opacity: 0, y: 28 },
        {
          opacity: 1,
          y: 0,
          duration: 0.95,
          stagger: 0.1,
          delay: 0.18,
          ease: "power3.out",
        }
      );

      gsap.to({}, {
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "bottom top",
          scrub: 0.6,
          onUpdate: (self) => {
            setHeroScroll(self.progress);
          },
        },
      });
    }, hero);

    return () => ctx.revert();
  }, []);

  function scrollToStudio(env?: EnvironmentMode) {
    if (env) setEnvironment(env);
    document.getElementById("studio")?.scrollIntoView({ behavior: "smooth" });
  }

  function handleAddToBag() {
    if (!activeProduct || !activeVariant) return;
    if (activeVariant.stock_quantity <= 0) {
      pushToast({
        title: "Out of Stock",
        description: "Please select an alternate size or finish.",
        tone: "error",
      });
      return;
    }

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
          1. NAVY & CORAL ATMOSPHERIC 3D HERO
          ============================================================ */}
      <section
        ref={heroRef}
        className="relative min-h-[96svh] bg-navy text-alabaster pt-20 overflow-hidden flex flex-col justify-center khora-grid-bg-dark"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 -right-40 w-[640px] h-[640px] rounded-full bg-coral/12 blur-[130px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-48 -left-40 w-[540px] h-[540px] rounded-full bg-[#244a75]/35 blur-[130px]"
        />

        <div className="khora-container relative z-10 py-10 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Editorial Column */}
          <div className="lg:col-span-6 space-y-7">
            <div data-hero-stagger>
              <SectionLabel tone="dark">
                Autumn / Winter 26 — Architectural Couture
              </SectionLabel>
            </div>

            <h1
              data-hero-stagger
              className="font-serif text-[clamp(3.1rem,6.4vw,5.75rem)] leading-[0.94] tracking-[-0.02em] font-normal"
            >
              Silhouettes that
              <br />
              move <em className="italic text-alabaster/90 font-light">like</em>
              <br />
              architecture.
            </h1>

            <p
              data-hero-stagger
              className="text-sm sm:text-base text-alabaster/70 leading-relaxed max-w-lg font-light"
            >
              Inspect physically simulated 420 GSM Japanese bonded wool,
              articulated chrome membranes, and real-time fused studio lighting
              before acquiring your numbered piece.
            </p>

            <div
              data-hero-stagger
              className="flex flex-wrap items-center gap-3.5 pt-2"
            >
              <Button
                variant="coral"
                size="lg"
                onClick={() => scrollToStudio()}
              >
                <Box className="w-4 h-4" />
                <span>Inspect in 3D</span>
              </Button>
              <Link href="/collections">
                <Button variant="outline-light" size="lg">
                  <span>Explore Capsules</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>

            <div
              data-hero-stagger
              className="pt-8 mt-6 border-t border-alabaster/12 grid grid-cols-3 gap-6 max-w-lg"
            >
              <div>
                <p className="font-serif text-2xl sm:text-3xl text-alabaster">
                  1:1
                </p>
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-alabaster/50 mt-1">
                  Digital-to-Shear
                </p>
              </div>
              <div>
                <p className="font-serif text-2xl sm:text-3xl text-alabaster">
                  0%
                </p>
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-alabaster/50 mt-1">
                  Sample Waste
                </p>
              </div>
              <div>
                <p className="font-serif text-2xl sm:text-3xl text-alabaster">
                  050
                </p>
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-alabaster/50 mt-1">
                  Numbered Runs
                </p>
              </div>
            </div>
          </div>

          {/* Right Live 3D Hero Stage */}
          <div className="lg:col-span-6 relative">
            <div className="relative aspect-[4/4.6] sm:aspect-[4/4.3] lg:aspect-[4/4.5] w-full max-w-[580px] mx-auto lg:ml-auto border border-alabaster/15 bg-obsidian overflow-hidden shadow-[0_32px_90px_rgba(0,0,0,0.5)]">
              {heroProduct && (
                <LazyGarmentScene
                  archetype={heroProduct.model_archetype}
                  modelUrl={heroProduct.model_url}
                  finishKey={heroProduct.default_finish}
                  environment={
                    heroProduct.model_archetype === "shell"
                      ? "chrome"
                      : "obsidian"
                  }
                  cameraAngle="hero"
                  autoRotate
                  enableZoom={false}
                  scrollProgress={heroScroll}
                  fallbackImage={
                    heroProduct.images[0]?.url ?? "/images/capsule-obsidian.jpg"
                  }
                  fallbackAlt={heroProduct.name}
                />
              )}

              {/* Subtle Top Studio HUD */}
              <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-center justify-between">
                <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-obsidian/70 backdrop-blur-md border border-alabaster/15 font-mono text-[9px] uppercase tracking-[0.2em] text-alabaster/80">
                  <span className="w-1.5 h-1.5 rounded-full bg-coral animate-pulse" />
                  Live WebGL · Drag 360°
                </span>
                <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-alabaster/60 bg-obsidian/60 px-2.5 py-1.5 border border-alabaster/10">
                  {heroProduct?.sku}
                </span>
              </div>

              {/* Floating Garment Switcher Card (echoing Stitch Screen 4) */}
              <div className="absolute bottom-4 left-4 right-4 bg-navy/85 backdrop-blur-xl border border-alabaster/15 p-3.5 sm:p-4">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-alabaster/55">
                    3D Hero Silhouette
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-coral">
                    Switch Model
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {featuredProducts.slice(0, 2).map((p, idx) => {
                    const active = heroProductIdx === idx;
                    return (
                      <button
                        key={p.id}
                        onClick={() => setHeroProductIdx(idx)}
                        className={cn(
                          "text-left p-2.5 border transition-all cursor-pointer",
                          active
                            ? "border-coral bg-alabaster/10"
                            : "border-alabaster/10 bg-alabaster/[0.03] hover:border-alabaster/30"
                        )}
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-serif text-sm sm:text-base text-alabaster truncate">
                            {p.name}
                          </span>
                          <span className="font-mono text-[10px] text-alabaster/70 shrink-0">
                            {formatCurrency(p.base_price_cents)}
                          </span>
                        </div>
                        <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-alabaster/50 mt-0.5 truncate">
                          {p.gsm_weight} · {p.default_finish.replace("-", " ")}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          2. SEASONAL ENVIRONMENTS
          ============================================================ */}
      <section className="py-20 lg:py-28 bg-alabaster border-b border-sand-dark">
        <div className="khora-container">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="space-y-3">
              <SectionLabel index="01">Curated Worlds</SectionLabel>
              <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-ink leading-[1.02]">
                Seasonal Environments
              </h2>
            </div>
            <p className="text-sm text-ink-muted max-w-sm leading-relaxed">
              Shift the 3D studio lighting architecture to inspect how each
              bonded wool and metallic shell responds under gallery illumination.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {SEASONAL_ENVIRONMENTS.map((env, idx) => {
              const isSelected = environment === env.id;
              return (
                <Reveal key={env.id} delay={idx * 0.08}>
                  <button
                    onClick={() => scrollToStudio(env.id)}
                    className="group w-full text-left cursor-pointer block"
                  >
                    <div className="flex items-center justify-between mb-3 font-mono text-[10px] uppercase tracking-[0.2em]">
                      <span className="text-ink">
                        <span className="text-ink-subtle mr-1.5">
                          {env.code} —
                        </span>
                        {env.title}
                      </span>
                      <span className="text-ink-subtle">{env.piecesLabel}</span>
                    </div>

                    <div
                      className={cn(
                        "relative aspect-[3/3.6] overflow-hidden bg-obsidian border transition-all duration-500",
                        isSelected
                          ? "border-coral ring-1 ring-coral"
                          : "border-sand-dark group-hover:border-navy"
                      )}
                    >
                      <Image
                        src={env.image}
                        alt={env.title}
                        fill
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-obsidian/75 via-obsidian/10 to-transparent" />
                      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-alabaster">
                        <span className="font-mono text-[9px] uppercase tracking-[0.2em]">
                          {env.subtitle}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.2em] text-coral group-hover:translate-x-0.5 transition-transform">
                          Load Stage <ArrowUpRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-ink-muted mt-3.5 leading-relaxed">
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
          3. INTERACTIVE 3D GARMENT INSPECTOR (#studio)
          ============================================================ */}
      <section
        id="studio"
        className="py-20 lg:py-28 bg-sand/45 border-b border-sand-dark scroll-mt-16"
      >
        <div className="khora-container">
          <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="space-y-3">
              <SectionLabel index="02">Interactive 3D Studio</SectionLabel>
              <h2 className="font-serif text-4xl sm:text-5xl text-ink leading-[1.02]">
                Garment Inspector
              </h2>
            </div>

            {/* Product Switcher Pills */}
            <div className="flex flex-wrap gap-2">
              {featuredProducts.map((p) => {
                const selected = activeProduct?.id === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => {
                      setActiveProductId(p.id);
                      setSelectedFinishKey("");
                      setSelectedSize("");
                      setRotationDeg(0);
                      setAutoRotate(true);
                    }}
                    className={cn(
                      "px-3.5 h-9 font-mono text-[10px] uppercase tracking-[0.18em] border transition-all cursor-pointer",
                      selected
                        ? "bg-navy text-alabaster border-navy"
                        : "bg-paper text-ink-muted border-sand-dark hover:border-ink hover:text-ink"
                    )}
                  >
                    {p.name}
                  </button>
                );
              })}
            </div>
          </Reveal>

          {activeProduct && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
              {/* Left 3D Viewport Card */}
              <div className="lg:col-span-7 flex flex-col bg-paper border border-sand-dark">
                <div className="flex items-center justify-between px-4 py-3 border-b border-sand-dark font-mono text-[9px] uppercase tracking-[0.2em] text-ink-subtle">
                  <span>
                    Stage: <strong className="text-ink">{environment}</strong>
                  </span>
                  <div className="flex items-center gap-2">
                    {(["obsidian", "chrome", "atelier"] as EnvironmentMode[]).map(
                      (mode) => (
                        <button
                          key={mode}
                          onClick={() => setEnvironment(mode)}
                          className={cn(
                            "px-2 py-1 border transition-colors cursor-pointer",
                            environment === mode
                              ? "border-navy bg-navy text-alabaster"
                              : "border-sand-dark text-ink-muted hover:text-ink"
                          )}
                        >
                          {mode}
                        </button>
                      )
                    )}
                  </div>
                </div>

                <div className="relative h-[420px] sm:h-[520px] lg:h-[560px] w-full">
                  <LazyGarmentScene
                    archetype={activeProduct.model_archetype}
                    modelUrl={activeProduct.model_url}
                    finishKey={activeFinish?.finish_key ?? activeProduct.default_finish}
                    colorHex={activeFinish?.color_hex}
                    materialParams={activeFinish?.material_params}
                    environment={environment}
                    cameraAngle={cameraAngle}
                    rotationDeg={rotationDeg}
                    autoRotate={autoRotate}
                    fallbackImage={
                      activeProduct.images[0]?.url ??
                      "/images/capsule-obsidian.jpg"
                    }
                    fallbackAlt={activeProduct.name}
                  />

                  {/* Camera Angle Selector Bar */}
                  <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
                    <div className="pointer-events-auto inline-flex bg-obsidian/75 backdrop-blur-md border border-alabaster/15 p-1">
                      {CAMERA_ANGLES.map((item) => (
                        <button
                          key={item.key}
                          onClick={() => setCameraAngle(item.key)}
                          className={cn(
                            "px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.18em] transition-colors cursor-pointer",
                            cameraAngle === item.key
                              ? "bg-coral text-alabaster"
                              : "text-alabaster/70 hover:text-alabaster"
                          )}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={() => setAutoRotate((v) => !v)}
                      className={cn(
                        "pointer-events-auto inline-flex items-center gap-1.5 px-3 py-2 font-mono text-[9px] uppercase tracking-[0.18em] border backdrop-blur-md transition-colors cursor-pointer",
                        autoRotate
                          ? "bg-alabaster text-obsidian border-alabaster"
                          : "bg-obsidian/75 text-alabaster/80 border-alabaster/20 hover:text-alabaster"
                      )}
                    >
                      <RotateCw className="w-3 h-3" />
                      <span>{autoRotate ? "Orbit On" : "Paused"}</span>
                    </button>
                  </div>
                </div>

                {/* Turntable Angle Range Slider */}
                <div className="px-5 py-4 border-t border-sand-dark flex items-center gap-4 bg-paper">
                  <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink-subtle shrink-0">
                    Turntable
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={360}
                    value={rotationDeg}
                    aria-label="Rotate 3D garment turntable"
                    onChange={(e) => {
                      setAutoRotate(false);
                      setRotationDeg(Number(e.target.value));
                    }}
                    className="khora-slider"
                  />
                  <span className="font-mono text-[10px] text-ink w-10 text-right shrink-0">
                    {rotationDeg}°
                  </span>
                </div>
              </div>

              {/* Right Configuration Panel */}
              <div className="lg:col-span-5 bg-paper border border-sand-dark p-6 sm:p-8 flex flex-col justify-between">
                <div className="space-y-6">
                  <div className="flex items-start justify-between gap-4 border-b border-sand-dark pb-5">
                    <div>
                      <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-ink-subtle mb-2">
                        {activeProduct.category?.name ?? "Archive"} ·{" "}
                        {activeProduct.sku}
                      </p>
                      <h3 className="font-serif text-3xl sm:text-4xl text-ink leading-tight">
                        {activeProduct.name}
                      </h3>
                      <p className="text-sm text-ink-muted mt-1">
                        {activeProduct.subtitle}
                      </p>
                    </div>
                    <p className="font-mono text-lg font-medium text-ink shrink-0">
                      {formatCurrency(unitPriceCents, activeProduct.currency)}
                    </p>
                  </div>

                  <p className="text-sm text-ink-muted leading-relaxed">
                    {activeProduct.description}
                  </p>

                  {/* Material & Finish */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em]">
                      <span className="text-ink-subtle">Material &amp; Finish</span>
                      <span className="text-ink font-medium">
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
                              const nextSizes = activeProduct.variants.filter(
                                (v) => v.finish_key === f.finish_key
                              );
                              const available = nextSizes.find(
                                (v) => v.stock_quantity > 0
                              );
                              setSelectedSize(
                                available?.size ?? nextSizes[0]?.size ?? ""
                              );
                            }}
                            className={cn(
                              "inline-flex items-center gap-2 px-3 py-2 border font-mono text-[10px] uppercase tracking-[0.16em] transition-all cursor-pointer",
                              selected
                                ? "border-navy bg-sand/70 text-ink"
                                : "border-sand-dark text-ink-muted hover:border-ink"
                            )}
                          >
                            <span
                              className="w-3 h-3 rounded-full border border-ink/25"
                              style={{ backgroundColor: f.color_hex }}
                            />
                            <span>{f.color_name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Size Selection */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em]">
                      <span className="text-ink-subtle">Select Size</span>
                      <span className="text-ink-muted">
                        {activeVariant && activeVariant.stock_quantity > 0
                          ? `${activeVariant.stock_quantity} in atelier`
                          : "Sold out"}
                      </span>
                    </div>
                    <div className="grid grid-cols-5 gap-2">
                      {sizesForFinish.map((variant) => {
                        const selected = activeVariant?.id === variant.id;
                        const soldOut = variant.stock_quantity <= 0;
                        return (
                          <button
                            key={variant.id}
                            disabled={soldOut}
                            onClick={() => setSelectedSize(variant.size)}
                            className={cn(
                              "h-10 font-mono text-[11px] uppercase border transition-all cursor-pointer disabled:opacity-35 disabled:line-through disabled:cursor-not-allowed",
                              selected
                                ? "bg-navy text-alabaster border-navy"
                                : "bg-paper text-ink border-sand-dark hover:border-ink"
                            )}
                          >
                            {variant.size}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Specs summary */}
                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-sand-dark">
                    <div>
                      <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink-subtle">
                        Weight
                      </p>
                      <p className="text-xs text-ink mt-0.5 font-medium">
                        {activeProduct.gsm_weight ?? "Custom"}
                      </p>
                    </div>
                    <div>
                      <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink-subtle">
                        Origin
                      </p>
                      <p className="text-xs text-ink mt-0.5 font-medium">
                        {activeProduct.origin ?? "Paris Atelier"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-7 space-y-3">
                  <Button
                    variant="primary"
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
                    className="flex items-center justify-center gap-2 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted hover:text-coral transition-colors"
                  >
                    <span>Open Full 3D Specification Sheet</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>

                  <div className="flex items-center justify-center gap-4 pt-2 font-mono text-[9px] uppercase tracking-[0.18em] text-ink-subtle">
                    <span className="inline-flex items-center gap-1">
                      <Check className="w-3 h-3 text-coral" /> Cash on Delivery
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-coral" /> Edition of{" "}
                      {activeProduct.edition_size ?? 50}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ============================================================
          4. CAPSULE ARCHIVE SHOWCASE
          ============================================================ */}
      <section className="py-20 lg:py-28 bg-alabaster border-b border-sand-dark">
        <div className="khora-container">
          <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div className="space-y-3">
              <SectionLabel index="03">Capsule Archive</SectionLabel>
              <h2 className="font-serif text-4xl sm:text-5xl text-ink leading-[1.02]">
                Numbered Editions
              </h2>
            </div>
            <Link
              href="/collections"
              className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-ink hover:text-coral transition-colors"
            >
              <span>View Full Gallery ({categories.length} Capsules)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product, idx) => {
              const primaryImg =
                product.images.find((i) => i.is_primary)?.url ??
                product.images[0]?.url ??
                "/images/capsule-obsidian.jpg";
              return (
                <Reveal key={product.id} delay={idx * 0.06}>
                  <Link
                    href={`/products/${product.slug}`}
                    className="group block h-full"
                  >
                    <div className="relative aspect-[3/4] bg-obsidian overflow-hidden border border-sand-dark mb-4">
                      <Image
                        src={primaryImg}
                        alt={product.name}
                        fill
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <div className="absolute top-3 left-3 font-mono text-[9px] uppercase tracking-[0.18em] bg-obsidian/70 text-alabaster px-2.5 py-1 backdrop-blur-sm">
                        {product.category?.code ?? "01"} · {product.gsm_weight}
                      </div>
                      <div className="absolute inset-x-0 bottom-0 p-3.5 bg-gradient-to-t from-obsidian/85 to-transparent opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 flex items-center justify-between text-alabaster">
                        <span className="font-mono text-[9px] uppercase tracking-[0.2em]">
                          Inspect in 3D
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-coral" />
                      </div>
                    </div>

                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-serif text-xl text-ink group-hover:text-coral transition-colors">
                        {product.name}
                      </h3>
                      <span className="font-mono text-xs text-ink">
                        {formatCurrency(product.base_price_cents)}
                      </span>
                    </div>
                    <p className="text-xs text-ink-muted mt-1 line-clamp-1">
                      {product.subtitle}
                    </p>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================================================
          5. BRAND STORYTELLING ("Zero Waste. Physical Precision.")
          ============================================================ */}
      <section className="py-20 lg:py-28 bg-alabaster">
        <div className="khora-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 border border-sand-dark bg-obsidian text-alabaster overflow-hidden">
            <div className="lg:col-span-6 relative min-h-[340px] lg:min-h-[480px]">
              <Image
                src="/images/atelier-hero.jpg"
                alt="KHORA atelier tailoring table with Japanese bonded wool and matte shears"
                fill
                className="object-cover"
              />
            </div>

            <div className="lg:col-span-6 p-8 sm:p-12 lg:p-16 flex flex-col justify-between bg-obsidian">
              <div className="space-y-6">
                <SectionLabel tone="dark">Atelier Philosophy</SectionLabel>
                <h2 className="font-serif text-4xl sm:text-5xl leading-[1.02]">
                  Zero Waste.
                  <br />
                  <em className="italic font-light text-alabaster/90">
                    Physical Precision.
                  </em>
                </h2>
                <p className="text-sm sm:text-base text-alabaster/70 leading-relaxed max-w-md font-light">
                  Every KHORA garment is pattern-engineered and draped in
                  real-time 3D before a single bolt of Japanese wool is cut.
                  What you rotate on screen is the exact seam geometry delivered
                  to your door.
                </p>
              </div>

              <div className="pt-10 mt-10 border-t border-alabaster/12 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                <div className="grid grid-cols-2 gap-8">
                  <div>
                    <p className="font-serif text-3xl text-alabaster">1:1</p>
                    <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-alabaster/50 mt-1">
                      Pattern Accuracy
                    </p>
                  </div>
                  <div>
                    <p className="font-serif text-3xl text-alabaster">0</p>
                    <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-alabaster/50 mt-1">
                      Physical Sample Sheets
                    </p>
                  </div>
                </div>

                <Link href="/atelier">
                  <Button variant="outline-light" size="md">
                    <span>Read Monograph</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          6. NEWSLETTER DISPATCH
          ============================================================ */}
      <section className="py-20 bg-navy text-alabaster khora-grid-bg-dark">
        <div className="khora-container max-w-3xl text-center space-y-6">
          <SectionLabel tone="dark">Private Dispatch</SectionLabel>
          <h2 className="font-serif text-4xl sm:text-5xl leading-[1.05]">
            Acquire numbered editions before public release.
          </h2>
          <p className="text-sm text-alabaster/70 max-w-lg mx-auto leading-relaxed">
            Inscribe for private 3D lookbook links, Tokyo &amp; Paris viewing
            invitations, and limited restock alerts.
          </p>
          <div className="max-w-md mx-auto pt-2">
            <NewsletterForm source="homepage" tone="dark" />
          </div>
        </div>
      </section>
    </>
  );
}

"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowUpRight,
  Box,
  Check,
  ImageIcon,
  RotateCw,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import type { ProductWithDetails } from "@/types/database";
import { LazyGarmentScene } from "@/components/three/LazyGarmentScene";
import type { CameraAngle } from "@/components/three/GarmentScene";
import type { EnvironmentMode } from "@/components/three/materialPresets";
import { Button } from "@/components/ui/Button";
import { useCartStore } from "@/lib/store/cart";
import { useUIStore } from "@/lib/store/ui";
import { cn, formatCurrency } from "@/lib/utils";

const ANGLES: { key: CameraAngle; label: string }[] = [
  { key: "hero", label: "3/4" },
  { key: "front", label: "Front" },
  { key: "side", label: "Side" },
  { key: "back", label: "Back" },
  { key: "detail", label: "Detail" },
];

export function ProductDetailClient({
  product,
  relatedProducts,
}: {
  product: ProductWithDetails;
  relatedProducts: ProductWithDetails[];
}) {
  const uniqueFinishes = useMemo(() => {
    const map = new Map<
      string,
      {
        finish_key: string;
        color_name: string;
        color_hex: string;
        material_params: ProductWithDetails["variants"][number]["material_params"];
      }
    >();
    for (const v of product.variants) {
      if (!map.has(v.finish_key)) {
        map.set(v.finish_key, {
          finish_key: v.finish_key,
          color_name: v.color_name,
          color_hex: v.color_hex,
          material_params: v.material_params,
        });
      }
    }
    return Array.from(map.values());
  }, [product.variants]);

  const initialFinish =
    uniqueFinishes.find((f) => f.finish_key === product.default_finish)
      ?.finish_key ??
    uniqueFinishes[0]?.finish_key ??
    "obsidian-wool";

  const [viewMode, setViewMode] = useState<"3d" | "photo">("3d");
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [selectedFinishKey, setSelectedFinishKey] = useState(initialFinish);
  const [environment, setEnvironment] = useState<EnvironmentMode>(
    product.model_archetype === "shell" ? "chrome" : "obsidian"
  );
  const [cameraAngle, setCameraAngle] = useState<CameraAngle>("hero");
  const [rotationDeg, setRotationDeg] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);

  const sizesForFinish = useMemo(
    () => product.variants.filter((v) => v.finish_key === selectedFinishKey),
    [product.variants, selectedFinishKey]
  );

  const [selectedSize, setSelectedSize] = useState(
    () =>
      sizesForFinish.find((v) => v.stock_quantity > 0)?.size ??
      sizesForFinish[0]?.size ??
      ""
  );

  const activeFinish =
    uniqueFinishes.find((f) => f.finish_key === selectedFinishKey) ??
    uniqueFinishes[0];

  const activeVariant =
    sizesForFinish.find((v) => v.size === selectedSize) ?? sizesForFinish[0];

  const unitPriceCents =
    activeVariant?.price_override_cents ?? product.base_price_cents;

  const addItem = useCartStore((s) => s.addItem);
  const { openCart, pushToast } = useUIStore();

  function handleAddToBag() {
    if (!activeVariant || activeVariant.stock_quantity <= 0) return;

    const img =
      product.images.find((i) => i.finish_key === activeVariant.finish_key)
        ?.url ??
      product.images.find((i) => i.is_primary)?.url ??
      product.images[0]?.url ??
      "/images/capsule-obsidian.jpg";

    addItem({
      variantId: activeVariant.id,
      productId: product.id,
      slug: product.slug,
      name: product.name,
      sku: activeVariant.sku,
      colorName: activeVariant.color_name,
      colorHex: activeVariant.color_hex,
      finishKey: activeVariant.finish_key,
      size: activeVariant.size,
      unitPriceCents,
      maxStock: activeVariant.stock_quantity,
      imageUrl: img,
      modelArchetype: product.model_archetype,
    });

    pushToast({
      title: "Added to Bag",
      description: `${product.name} · ${activeVariant.color_name} (${activeVariant.size})`,
      tone: "accent",
    });
    openCart();
  }

  return (
    <div className="pt-24 pb-24 bg-alabaster min-h-screen">
      <div className="khora-container">
        {/* Breadcrumb */}
        <Link
          href="/collections"
          className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted hover:text-ink mb-8 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Collections</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Studio / Gallery Column */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-paper border border-sand-dark">
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-sand-dark">
                <div className="inline-flex border border-sand-dark">
                  <button
                    onClick={() => setViewMode("3d")}
                    className={cn(
                      "px-3 py-1.5 inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.18em] cursor-pointer",
                      viewMode === "3d"
                        ? "bg-navy text-alabaster"
                        : "bg-paper text-ink-muted hover:text-ink"
                    )}
                  >
                    <Box className="w-3 h-3" />
                    <span>3D Studio</span>
                  </button>
                  <button
                    onClick={() => setViewMode("photo")}
                    className={cn(
                      "px-3 py-1.5 inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.18em] cursor-pointer",
                      viewMode === "photo"
                        ? "bg-navy text-alabaster"
                        : "bg-paper text-ink-muted hover:text-ink"
                    )}
                  >
                    <ImageIcon className="w-3 h-3" />
                    <span>Editorial ({product.images.length})</span>
                  </button>
                </div>

                {viewMode === "3d" && (
                  <div className="flex items-center gap-1.5">
                    {(["obsidian", "chrome", "atelier"] as EnvironmentMode[]).map(
                      (mode) => (
                        <button
                          key={mode}
                          onClick={() => setEnvironment(mode)}
                          className={cn(
                            "px-2 py-1 font-mono text-[9px] uppercase tracking-[0.16em] border cursor-pointer",
                            environment === mode
                              ? "border-coral bg-coral text-alabaster"
                              : "border-sand-dark text-ink-muted hover:text-ink"
                          )}
                        >
                          {mode}
                        </button>
                      )
                    )}
                  </div>
                )}
              </div>

              <div className="relative h-[440px] sm:h-[560px] lg:h-[620px] bg-obsidian overflow-hidden">
                {viewMode === "3d" ? (
                  <>
                    <LazyGarmentScene
                      archetype={product.model_archetype}
                      modelUrl={product.model_url}
                      finishKey={activeFinish?.finish_key ?? product.default_finish}
                      colorHex={activeFinish?.color_hex}
                      materialParams={activeFinish?.material_params}
                      environment={environment}
                      cameraAngle={cameraAngle}
                      rotationDeg={rotationDeg}
                      autoRotate={autoRotate}
                      fallbackImage={
                        product.images[0]?.url ?? "/images/capsule-obsidian.jpg"
                      }
                      fallbackAlt={product.name}
                    />
                    <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
                      <div className="pointer-events-auto inline-flex bg-obsidian/75 backdrop-blur-md border border-alabaster/15 p-1">
                        {ANGLES.map((a) => (
                          <button
                            key={a.key}
                            onClick={() => setCameraAngle(a.key)}
                            className={cn(
                              "px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.18em] cursor-pointer",
                              cameraAngle === a.key
                                ? "bg-coral text-alabaster"
                                : "text-alabaster/70 hover:text-alabaster"
                            )}
                          >
                            {a.label}
                          </button>
                        ))}
                      </div>
                      <button
                        onClick={() => setAutoRotate((v) => !v)}
                        className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-2 font-mono text-[9px] uppercase tracking-[0.18em] bg-obsidian/75 text-alabaster border border-alabaster/20 cursor-pointer"
                      >
                        <RotateCw className="w-3 h-3" />
                        <span>{autoRotate ? "Orbit On" : "Paused"}</span>
                      </button>
                    </div>
                  </>
                ) : (
                  <Image
                    src={
                      product.images[activeImgIdx]?.url ??
                      "/images/capsule-obsidian.jpg"
                    }
                    alt={
                      product.images[activeImgIdx]?.alt_text ?? product.name
                    }
                    fill
                    className="object-cover"
                  />
                )}
              </div>

              {viewMode === "3d" && (
                <div className="px-5 py-4 border-t border-sand-dark flex items-center gap-4">
                  <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink-subtle">
                    360° Turntable
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={360}
                    value={rotationDeg}
                    onChange={(e) => {
                      setAutoRotate(false);
                      setRotationDeg(Number(e.target.value));
                    }}
                    className="khora-slider"
                  />
                  <span className="font-mono text-[10px] w-10 text-right">
                    {rotationDeg}°
                  </span>
                </div>
              )}
            </div>

            {/* Thumbnail Strip */}
            {product.images.length > 0 && (
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                <button
                  onClick={() => setViewMode("3d")}
                  className={cn(
                    "aspect-square border bg-obsidian text-alabaster flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-colors",
                    viewMode === "3d"
                      ? "border-coral ring-1 ring-coral"
                      : "border-sand-dark hover:border-ink"
                  )}
                >
                  <Box className="w-5 h-5 text-coral" />
                  <span className="font-mono text-[8px] uppercase tracking-[0.18em]">
                    Live 3D
                  </span>
                </button>
                {product.images.map((img, i) => (
                  <button
                    key={img.id}
                    onClick={() => {
                      setActiveImgIdx(i);
                      setViewMode("photo");
                    }}
                    className={cn(
                      "relative aspect-square border overflow-hidden cursor-pointer",
                      viewMode === "photo" && activeImgIdx === i
                        ? "border-coral ring-1 ring-coral"
                        : "border-sand-dark hover:border-ink"
                    )}
                  >
                    <Image
                      src={img.url}
                      alt={img.alt_text}
                      fill
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Purchase & Specs Column */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-7">
            <div className="border-b border-sand-dark pb-6 space-y-3">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-ink-subtle">
                <span>
                  {product.category?.code ?? "01"} ·{" "}
                  {product.category?.name ?? "Archive"}
                </span>
                <span>{product.sku}</span>
              </div>
              <h1 className="font-serif text-4xl sm:text-5xl text-ink leading-[1.02]">
                {product.name}
              </h1>
              <p className="text-sm text-ink-muted">{product.subtitle}</p>
              <p className="font-mono text-2xl font-medium text-ink pt-1">
                {formatCurrency(unitPriceCents, product.currency)}
              </p>
            </div>

            <p className="text-sm text-ink-muted leading-relaxed">
              {product.description}
            </p>

            {/* Finish Selector */}
            <div className="space-y-3">
              <div className="flex justify-between font-mono text-[10px] uppercase tracking-[0.2em]">
                <span className="text-ink-subtle">Material &amp; Finish</span>
                <span className="text-ink font-medium">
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
                        const matching = product.variants.filter(
                          (v) => v.finish_key === f.finish_key
                        );
                        const inStock = matching.find(
                          (v) => v.stock_quantity > 0
                        );
                        setSelectedSize(
                          inStock?.size ?? matching[0]?.size ?? ""
                        );
                      }}
                      className={cn(
                        "inline-flex items-center gap-2 px-3.5 py-2.5 border font-mono text-[10px] uppercase tracking-[0.16em] cursor-pointer transition-all",
                        selected
                          ? "border-navy bg-sand/70 text-ink"
                          : "border-sand-dark bg-paper text-ink-muted hover:border-ink"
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

            {/* Size Selector */}
            <div className="space-y-3">
              <div className="flex justify-between font-mono text-[10px] uppercase tracking-[0.2em]">
                <span className="text-ink-subtle">Size</span>
                <span
                  className={
                    activeVariant && activeVariant.stock_quantity > 0
                      ? "text-ink-muted"
                      : "text-coral"
                  }
                >
                  {activeVariant && activeVariant.stock_quantity > 0
                    ? `${activeVariant.stock_quantity} available in atelier`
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
                        "h-11 font-mono text-[11px] uppercase border cursor-pointer disabled:opacity-35 disabled:line-through disabled:cursor-not-allowed transition-colors",
                        selected
                          ? "bg-navy text-alabaster border-navy"
                          : "bg-paper text-ink border-sand-dark hover:border-ink"
                      )}
                    >
                      {v.size}
                    </button>
                  );
                })}
              </div>
            </div>

            <Button
              variant="primary"
              size="lg"
              className="w-full"
              disabled={!activeVariant || activeVariant.stock_quantity <= 0}
              onClick={handleAddToBag}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>
                Add to Bag — {formatCurrency(unitPriceCents, product.currency)}
              </span>
            </Button>

            {/* Trust Micro-bar */}
            <div className="grid grid-cols-3 gap-3 py-4 border-y border-sand-dark text-[10px] font-mono uppercase tracking-[0.14em] text-ink-muted">
              <div className="flex flex-col items-center gap-1.5 text-center">
                <Truck className="w-4 h-4 text-ink" />
                <span>Courier Delivery</span>
              </div>
              <div className="flex flex-col items-center gap-1.5 text-center">
                <Check className="w-4 h-4 text-coral" />
                <span>Cash on Delivery</span>
              </div>
              <div className="flex flex-col items-center gap-1.5 text-center">
                <ShieldCheck className="w-4 h-4 text-ink" />
                <span>Numbered Piece</span>
              </div>
            </div>

            {/* Technical Specifications */}
            <div className="space-y-4">
              <h2 className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-subtle">
                Technical Specifications
              </h2>
              <dl className="divide-y divide-sand-dark border border-sand-dark bg-paper">
                <div className="px-4 py-3 flex justify-between gap-4 text-xs">
                  <dt className="text-ink-subtle font-mono uppercase text-[10px] tracking-[0.14em]">
                    Composition
                  </dt>
                  <dd className="text-ink text-right">
                    {product.material_composition}
                  </dd>
                </div>
                <div className="px-4 py-3 flex justify-between gap-4 text-xs">
                  <dt className="text-ink-subtle font-mono uppercase text-[10px] tracking-[0.14em]">
                    Weight
                  </dt>
                  <dd className="text-ink">{product.gsm_weight}</dd>
                </div>
                <div className="px-4 py-3 flex justify-between gap-4 text-xs">
                  <dt className="text-ink-subtle font-mono uppercase text-[10px] tracking-[0.14em]">
                    Origin
                  </dt>
                  <dd className="text-ink">{product.origin}</dd>
                </div>
                {product.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="px-4 py-3 flex justify-between gap-4 text-xs"
                  >
                    <dt className="text-ink-subtle font-mono uppercase text-[10px] tracking-[0.14em]">
                      {spec.label}
                    </dt>
                    <dd className="text-ink text-right">{spec.value}</dd>
                  </div>
                ))}
                {product.care_instructions && (
                  <div className="px-4 py-3 flex justify-between gap-4 text-xs">
                    <dt className="text-ink-subtle font-mono uppercase text-[10px] tracking-[0.14em]">
                      Care
                    </dt>
                    <dd className="text-ink text-right">
                      {product.care_instructions}
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          </div>
        </div>

        {/* Related Pieces */}
        {relatedProducts.length > 0 && (
          <section className="mt-24 pt-16 border-t border-sand-dark">
            <h2 className="font-serif text-3xl sm:text-4xl text-ink mb-8">
              Companion Silhouettes
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {relatedProducts.map((rel) => {
                const img =
                  rel.images.find((i) => i.is_primary)?.url ??
                  rel.images[0]?.url ??
                  "/images/capsule-obsidian.jpg";
                return (
                  <Link
                    key={rel.id}
                    href={`/products/${rel.slug}`}
                    className="group block"
                  >
                    <div className="relative aspect-[3/3.8] bg-obsidian overflow-hidden border border-sand-dark mb-3">
                      <Image
                        src={img}
                        alt={rel.name}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex items-baseline justify-between">
                      <span className="font-serif text-xl text-ink group-hover:text-coral transition-colors">
                        {rel.name}
                      </span>
                      <span className="font-mono text-xs flex items-center gap-1">
                        {formatCurrency(rel.base_price_cents)}
                        <ArrowUpRight className="w-3 h-3 opacity-50" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

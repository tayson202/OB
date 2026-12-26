"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ImageIcon,
  Move3d,
  RotateCw,
  ShieldCheck,
  ShoppingBag,
  Truck,
  X,
} from "lucide-react";
import type { ProductWithDetails } from "@/types/database";
import type { CameraAngle } from "@/components/three/GarmentScene";
import { useGlobalSceneStore } from "@/engine/GlobalSceneManager";
import { worldStateRef, type WorldEnvironment } from "@/engine/worldState";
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
  const {
    activeEnvironment,
    cameraAngle,
    turntableDeg,
    autoRotate,
    setActiveProduct,
    setEnvironment,
    setCameraAngle,
    setTurntableDeg,
    setAutoRotate,
  } = useGlobalSceneStore();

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

  const [selectedFinishKey, setSelectedFinishKey] = useState(initialFinish);
  const [galleryOpen, setGalleryOpen] = useState(false);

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

  // Bind this product directly into the global persistent WebGL Studio Chamber!
  useEffect(() => {
    setActiveProduct({
      id: product.id,
      slug: product.slug,
      name: product.name,
      archetype: product.model_archetype,
      finishKey: activeFinish?.finish_key ?? product.default_finish,
      colorHex: activeFinish?.color_hex,
      modelUrl: product.model_url,
      materialParams: activeFinish?.material_params,
    });
  }, [product, activeFinish, setActiveProduct]);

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
    <div className="pt-24 pb-24 min-h-screen text-alabaster">
      <div className="khora-container">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <Link
            href="/collections"
            className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-alabaster/70 hover:text-coral transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Sanctuary</span>
          </Link>

          <button
            onClick={() => setGalleryOpen(true)}
            className="khora-glass-soft px-3.5 py-2 inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.2em] text-alabaster cursor-pointer hover:border-coral"
          >
            <ImageIcon className="w-3.5 h-3.5 text-coral" />
            <span>Editorial Photography ({product.images.length})</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left side is WIDE OPEN — frames the live 3D garment directly inside the global Canvas */}
          <div
            className="lg:col-span-7 min-h-[380px] lg:min-h-[72vh] flex flex-col justify-between cursor-grab active:cursor-grabbing"
            onPointerDown={(e) => {
              worldStateRef.isDragging = true;
              worldStateRef.lastPointerX = e.clientX;
              setAutoRotate(false);
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="khora-glass-soft px-3.5 py-1.5 inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.2em] text-alabaster/80">
                <Move3d className="w-3.5 h-3.5 text-coral" />
                <span>Drag Directly to Rotate 360°</span>
              </div>

              <div className="khora-glass-soft p-1 inline-flex gap-1">
                {(["obsidian", "chrome", "atelier", "void"] as WorldEnvironment[]).map(
                  (mode) => (
                    <button
                      key={mode}
                      onClick={(e) => {
                        e.stopPropagation();
                        setEnvironment(mode);
                      }}
                      className={cn(
                        "px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.16em] cursor-pointer",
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

            <div className="space-y-3 mt-auto">
              <div className="flex flex-wrap items-center gap-2">
                <div className="khora-glass p-1 inline-flex">
                  {ANGLES.map((a) => (
                    <button
                      key={a.key}
                      onClick={(e) => {
                        e.stopPropagation();
                        setCameraAngle(a.key);
                      }}
                      className={cn(
                        "px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.18em] cursor-pointer",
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
                  onClick={(e) => {
                    e.stopPropagation();
                    setAutoRotate(!autoRotate);
                  }}
                  className="khora-glass px-3 py-2 inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-alabaster cursor-pointer"
                >
                  <RotateCw className="w-3 h-3 text-coral" />
                  <span>{autoRotate ? "Orbit On" : "Paused"}</span>
                </button>
              </div>

              <div className="khora-glass px-4 py-3 flex items-center gap-4 max-w-md">
                <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-alabaster/60 shrink-0">
                  Turntable
                </span>
                <input
                  type="range"
                  min={0}
                  max={360}
                  value={turntableDeg}
                  onPointerDown={(e) => e.stopPropagation()}
                  onChange={(e) => {
                    setAutoRotate(false);
                    setTurntableDeg(Number(e.target.value));
                  }}
                  className="khora-slider"
                />
                <span className="font-mono text-[10px] w-9 text-right shrink-0">
                  {turntableDeg}°
                </span>
              </div>
            </div>
          </div>

          {/* Right Translucent Glass Purchase & Specs Panel */}
          <div className="lg:col-span-5 khora-glass-strong p-6 sm:p-8 space-y-6">
            <div className="border-b border-alabaster/12 pb-5 space-y-2.5">
              <div className="flex justify-between font-mono text-[9px] uppercase tracking-[0.22em] text-coral">
                <span>
                  {product.category?.code ?? "01"} ·{" "}
                  {product.category?.name ?? "Archive"}
                </span>
                <span className="text-alabaster/50">{product.sku}</span>
              </div>
              <h1 className="font-serif text-4xl sm:text-5xl text-alabaster leading-[1.0]">
                {product.name}
              </h1>
              <p className="text-xs text-alabaster/65">{product.subtitle}</p>
              <p className="font-mono text-2xl text-alabaster font-medium pt-1">
                {formatCurrency(unitPriceCents, product.currency)}
              </p>
            </div>

            <p className="text-sm text-alabaster/72 leading-relaxed">
              {product.description}
            </p>

            {/* Finish Selector */}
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

            {/* Size Selector */}
            <div className="space-y-2.5">
              <div className="flex justify-between font-mono text-[9px] uppercase tracking-[0.2em]">
                <span className="text-alabaster/50">Size</span>
                <span className="text-alabaster/70">
                  {activeVariant && activeVariant.stock_quantity > 0
                    ? `${activeVariant.stock_quantity} available`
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

            <Button
              variant="coral"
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

            <div className="grid grid-cols-3 gap-3 py-4 border-y border-alabaster/12 text-[9px] font-mono uppercase tracking-[0.14em] text-alabaster/65">
              <div className="flex flex-col items-center gap-1.5 text-center">
                <Truck className="w-4 h-4 text-alabaster" />
                <span>Courier Delivery</span>
              </div>
              <div className="flex flex-col items-center gap-1.5 text-center">
                <Check className="w-4 h-4 text-coral" />
                <span>Cash on Delivery</span>
              </div>
              <div className="flex flex-col items-center gap-1.5 text-center">
                <ShieldCheck className="w-4 h-4 text-alabaster" />
                <span>Numbered Piece</span>
              </div>
            </div>

            {/* Technical Specs */}
            <dl className="divide-y divide-alabaster/10 text-xs">
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-alabaster/50">
                  Weight
                </dt>
                <dd>{product.gsm_weight}</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-alabaster/50">
                  Origin
                </dt>
                <dd>{product.origin}</dd>
              </div>
              {product.specs.map((spec) => (
                <div key={spec.label} className="py-2.5 flex justify-between gap-4">
                  <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-alabaster/50">
                    {spec.label}
                  </dt>
                  <dd className="text-right text-alabaster/85">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Companion Pieces */}
        {relatedProducts.length > 0 && (
          <section className="mt-20 pt-12 border-t border-alabaster/12">
            <h2 className="font-serif text-3xl text-alabaster mb-6">
              Companion Silhouettes
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {relatedProducts.map((rel) => {
                const img =
                  rel.images.find((i) => i.is_primary)?.url ??
                  rel.images[0]?.url ??
                  "/images/capsule-obsidian.jpg";
                return (
                  <Link
                    key={rel.id}
                    href={`/products/${rel.slug}`}
                    className="group khora-glass p-4 flex items-center gap-4 hover:border-coral transition-colors"
                  >
                    <div className="relative w-16 h-20 bg-obsidian shrink-0 overflow-hidden">
                      <Image src={img} alt={rel.name} fill className="object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-serif text-xl text-alabaster truncate">
                        {rel.name}
                      </p>
                      <p className="font-mono text-[10px] text-alabaster/65 flex items-center justify-between mt-1">
                        <span>{formatCurrency(rel.base_price_cents)}</span>
                        <ArrowUpRight className="w-3 h-3 text-coral" />
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* Editorial Photo Modal */}
      {galleryOpen && (
        <div
          className="fixed inset-0 z-[110] bg-obsidian/85 backdrop-blur-xl flex items-center justify-center p-6"
          onClick={() => setGalleryOpen(false)}
        >
          <div
            className="max-w-4xl w-full khora-glass-strong p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-alabaster/12 pb-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.22em]">
                {product.name} — Editorial Photography
              </span>
              <button
                onClick={() => setGalleryOpen(false)}
                className="p-1 text-alabaster/70 hover:text-alabaster cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {product.images.map((img) => (
                <div key={img.id} className="relative aspect-[3/4] bg-obsidian overflow-hidden">
                  <Image src={img.url} alt={img.alt_text} fill className="object-cover" />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

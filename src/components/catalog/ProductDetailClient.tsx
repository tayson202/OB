"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ShieldCheck,
  ShoppingBag,
  Truck,
  X,
} from "lucide-react";
import type { ProductWithDetails } from "@/types/database";
import { ProductStage } from "@/components/product/ProductStage";
import { Button } from "@/components/ui/Button";
import { useCartStore } from "@/lib/store/cart";
import { useUIStore } from "@/lib/store/ui";
import { cn, formatCurrency } from "@/lib/utils";

function isCutoutImage(url: string) {
  return url.includes("/images/product-");
}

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

  const [selectedFinishKey, setSelectedFinishKey] = useState(initialFinish);
  const [fullscreen, setFullscreen] = useState(false);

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
      "/images/product-burgundy-hoodie.webp";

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
        <div className="mb-6">
          <Link
            href="/collections"
            className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-alabaster/75 hover:text-coral transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Collections</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Real Product Stage (Authentic Studio Photo + Zoom, or Genuine GLB 3D) */}
          <div className="lg:col-span-7 h-[480px] sm:h-[600px] lg:h-[680px] shadow-[0_32px_90px_rgba(0,0,0,0.45)]">
            <ProductStage
              name={product.name}
              modelUrl={product.model_url}
              images={product.images}
              finishKey={activeFinish?.finish_key}
              colorHex={activeFinish?.color_hex}
              materialParams={activeFinish?.material_params}
              onExpand={() => setFullscreen(true)}
            />
          </div>

          {/* Right Purchase & Specs Panel */}
          <div className="lg:col-span-5 khora-glass-strong p-6 sm:p-8 space-y-6">
            <div className="border-b border-alabaster/12 pb-5 space-y-2.5">
              <div className="flex justify-between font-mono text-[9px] uppercase tracking-[0.22em] text-coral">
                <span>
                  {product.category?.code ?? "01"} ·{" "}
                  {product.category?.name ?? "Collection"}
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

            <p className="text-sm text-alabaster/75 leading-relaxed">
              {product.description}
            </p>

            {/* Color Selection */}
            <div className="space-y-2.5">
              <div className="flex justify-between font-mono text-[9px] uppercase tracking-[0.2em]">
                <span className="text-alabaster/50">Color</span>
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
                <span>Verified Stock</span>
              </div>
            </div>

            <dl className="divide-y divide-alabaster/10 text-xs">
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-alabaster/50">
                  Composition
                </dt>
                <dd className="text-right text-alabaster/85">
                  {product.material_composition}
                </dd>
              </div>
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
                <div
                  key={spec.label}
                  className="py-2.5 flex justify-between gap-4"
                >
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
              You May Also Pair With
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {relatedProducts.map((rel) => {
                const img =
                  rel.images.find((i) => i.is_primary)?.url ??
                  rel.images[0]?.url ??
                  "/images/product-burgundy-hoodie.webp";
                const cutout = isCutoutImage(img);
                return (
                  <Link
                    key={rel.id}
                    href={`/products/${rel.slug}`}
                    className="group khora-glass-strong p-4 flex items-center gap-4 hover:border-coral transition-colors"
                  >
                    <div
                      className={cn(
                        "relative w-16 h-20 shrink-0 overflow-hidden",
                        cutout ? "bg-[#f6f4f0]" : "bg-obsidian"
                      )}
                    >
                      <Image
                        src={img}
                        alt={rel.name}
                        fill
                        sizes="64px"
                        className={cutout ? "object-contain p-1.5" : "object-cover"}
                      />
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

      {/* Fullscreen Studio Modal */}
      {fullscreen && (
        <div
          className="fixed inset-0 z-[110] bg-black/85 backdrop-blur-xl flex items-center justify-center p-4 sm:p-8"
          onClick={() => setFullscreen(false)}
        >
          <div
            className="relative w-full max-w-4xl h-[82vh] bg-[#f6f4f0] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setFullscreen(false)}
              aria-label="Close fullscreen view"
              className="absolute top-4 right-4 z-20 w-9 h-9 bg-white border border-black/15 text-[#111318] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <Image
              src={
                product.images.find((i) => i.is_primary)?.url ??
                product.images[0]?.url ??
                "/images/product-burgundy-hoodie.webp"
              }
              alt={product.name}
              fill
              className="object-contain p-8"
            />
          </div>
        </div>
      )}
    </div>
  );
}

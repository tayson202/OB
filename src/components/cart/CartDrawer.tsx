"use client";

import { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { computeCartTotals, useCartStore } from "@/lib/store/cart";
import { useUIStore } from "@/lib/store/ui";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

export function CartDrawer() {
  const { isCartOpen, closeCart } = useUIStore();
  const { items, isHydrated, updateQuantity, removeItem } = useCartStore();
  const totals = computeCartTotals(items);

  useEffect(() => {
    if (!isCartOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isCartOpen, closeCart]);

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            onClick={closeCart}
            className="fixed inset-0 z-[90] bg-obsidian/55 backdrop-blur-xs"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-0 right-0 bottom-0 z-[95] w-full max-w-md bg-alabaster border-l border-sand-dark flex flex-col shadow-2xl"
            aria-label="Shopping Bag"
          >
            <div className="h-16 px-6 flex items-center justify-between border-b border-sand-dark shrink-0">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-4 h-4 text-ink" />
                <span className="font-mono text-[11px] uppercase tracking-[0.22em]">
                  Your Bag ({isHydrated ? totals.itemCount : 0})
                </span>
              </div>
              <button
                onClick={closeCart}
                className="p-1.5 text-ink-muted hover:text-ink transition-colors cursor-pointer"
                aria-label="Close shopping bag"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {!isHydrated || items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-16">
                  <div className="w-12 h-12 rounded-full bg-sand flex items-center justify-center mb-4">
                    <ShoppingBag className="w-5 h-5 text-ink-subtle" />
                  </div>
                  <p className="font-serif text-2xl text-ink mb-2">
                    Your bag is empty
                  </p>
                  <p className="text-sm text-ink-muted max-w-[240px] mb-6">
                    Explore our sculpted outerwear and inspect every seam in
                    real-time 3D.
                  </p>
                  <Link href="/collections" onClick={closeCart}>
                    <Button variant="primary" size="sm">
                      Explore Collections
                    </Button>
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-sand-dark">
                  <AnimatePresence initial={false}>
                    {items.map((item) => (
                      <motion.li
                        key={item.variantId}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, height: 0, overflow: "hidden" }}
                        className="py-5 flex gap-4"
                      >
                        <Link
                          href={`/products/${item.slug}`}
                          onClick={closeCart}
                          className="relative w-20 h-24 bg-obsidian shrink-0 overflow-hidden"
                        >
                          <Image
                            src={item.imageUrl}
                            alt={item.name}
                            fill
                            className="object-cover"
                          />
                        </Link>
                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <Link
                                href={`/products/${item.slug}`}
                                onClick={closeCart}
                                className="font-serif text-lg leading-tight text-ink hover:text-coral transition-colors truncate"
                              >
                                {item.name}
                              </Link>
                              <button
                                onClick={() => removeItem(item.variantId)}
                                className="text-ink-subtle hover:text-coral transition-colors cursor-pointer shrink-0"
                                aria-label={`Remove ${item.name}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-ink/20"
                                style={{ backgroundColor: item.colorHex }}
                              />
                              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                                {item.colorName} · {item.size}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-3">
                            <div className="inline-flex items-center border border-sand-dark bg-paper">
                              <button
                                onClick={() =>
                                  updateQuantity(
                                    item.variantId,
                                    item.quantity - 1
                                  )
                                }
                                className="w-7 h-7 inline-flex items-center justify-center text-ink-muted hover:text-ink cursor-pointer"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-8 text-center font-mono text-[11px]">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() =>
                                  updateQuantity(
                                    item.variantId,
                                    item.quantity + 1
                                  )
                                }
                                disabled={item.quantity >= item.maxStock}
                                className="w-7 h-7 inline-flex items-center justify-center text-ink-muted hover:text-ink disabled:opacity-35 cursor-pointer"
                                aria-label="Increase quantity"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            <span className="font-mono text-xs text-ink font-medium">
                              {formatCurrency(
                                item.unitPriceCents * item.quantity
                              )}
                            </span>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {isHydrated && items.length > 0 && (
              <div className="border-t border-sand-dark px-6 py-5 bg-sand/40 space-y-4 shrink-0">
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between text-ink-muted">
                    <span>Subtotal</span>
                    <span className="font-mono text-ink">
                      {formatCurrency(totals.subtotalCents)}
                    </span>
                  </div>
                  <div className="flex justify-between text-ink-muted">
                    <span>Insured Courier</span>
                    <span className="font-mono text-ink">
                      {totals.shippingCents === 0
                        ? "COMPLIMENTARY"
                        : formatCurrency(totals.shippingCents)}
                    </span>
                  </div>
                  <div className="flex justify-between text-ink-muted">
                    <span>Estimated Tax (8%)</span>
                    <span className="font-mono text-ink">
                      {formatCurrency(totals.taxCents)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2.5 border-t border-sand-dark font-medium text-sm text-ink">
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em]">
                      Total
                    </span>
                    <span className="font-mono">
                      {formatCurrency(totals.totalCents)}
                    </span>
                  </div>
                </div>

                <Link href="/checkout" onClick={closeCart} className="block">
                  <Button variant="primary" size="lg" className="w-full">
                    <span>Proceed to Checkout</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <p className="text-center font-mono text-[9px] uppercase tracking-[0.18em] text-ink-subtle">
                  Cash on delivery · Complimentary shipping over $1,500
                </p>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

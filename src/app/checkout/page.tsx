"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Banknote,
  CreditCard,
  Landmark,
  Lock,
  ShoppingBag,
} from "lucide-react";
import { computeCartTotals, useCartStore } from "@/lib/store/cart";
import { useUIStore } from "@/lib/store/ui";
import { getAvailablePaymentProviders } from "@/lib/payments/adapter";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { SectionLabel } from "@/components/ui/SectionLabel";
import type { PaymentMethod } from "@/types/database";

const PAYMENT_ICONS: Record<PaymentMethod, typeof Banknote> = {
  cod: Banknote,
  card: CreditCard,
  wire: Landmark,
};

export default function CheckoutPage() {
  const router = useRouter();
  const { items, isHydrated, clearCart } = useCartStore();
  const pushToast = useUIStore((s) => s.pushToast);
  const totals = computeCartTotals(items);
  const providers = getAvailablePaymentProviders();

  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [stateProvince, setStateProvince] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [countryCode, setCountryCode] = useState("US");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (items.length === 0) {
      setError("Your bag is empty.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          customer_name: fullName,
          customer_phone: phone,
          shipping_address: {
            full_name: fullName,
            phone,
            line1,
            line2: line2 || undefined,
            city,
            state_province: stateProvince || undefined,
            postal_code: postalCode,
            country_code: countryCode,
          },
          payment_method: paymentMethod,
          notes: notes || undefined,
          items: items.map((i) => ({
            variant_id: i.variantId,
            quantity: i.quantity,
          })),
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Unable to place order.");
        return;
      }

      try {
        sessionStorage.setItem(
          `khora-order-${json.order.order_number}`,
          JSON.stringify({ ...json.order, mode: json.mode })
        );
      } catch {
        // Ignore storage quota issues
      }

      clearCart();
      pushToast({
        title: "Order Confirmed",
        description: `Reference ${json.order.order_number}`,
        tone: "accent",
      });
      router.push(`/orders/${json.order.order_number}`);
    } catch {
      setError("Network error while submitting your order.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!isHydrated) {
    return (
      <div className="pt-32 pb-24 khora-container text-center font-mono text-[10px] uppercase tracking-[0.22em] text-alabaster/50">
        Preparing checkout...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="pt-32 pb-28 khora-container max-w-xl text-center space-y-5 text-alabaster">
        <div className="khora-glass p-12 space-y-5">
          <div className="w-14 h-14 mx-auto rounded-full bg-alabaster/10 flex items-center justify-center">
            <ShoppingBag className="w-6 h-6 text-coral" />
          </div>
          <h1 className="font-serif text-4xl">Your bag is empty</h1>
          <p className="text-sm text-alabaster/65">
            Add an architectural silhouette from our 3D Capsule Sanctuary to
            proceed to checkout.
          </p>
          <div className="pt-2">
            <Link href="/collections">
              <Button variant="coral" size="lg">
                Explore 3D Collections
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-28 pb-24 min-h-screen text-alabaster">
      <div className="khora-container">
        <Link
          href="/collections"
          className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-alabaster/65 hover:text-coral mb-8"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Continue Exploring</span>
        </Link>

        <div className="mb-10 space-y-2 border-b border-alabaster/12 pb-6">
          <SectionLabel tone="dark">Secure Atelier Checkout</SectionLabel>
          <h1 className="font-serif text-4xl sm:text-5xl text-alabaster">
            Acquisition &amp; Delivery
          </h1>
        </div>

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          <div className="lg:col-span-7 space-y-6">
            <section className="khora-glass-strong p-6 sm:p-8 space-y-5">
              <h2 className="font-mono text-[10px] uppercase tracking-[0.22em] text-coral">
                01 — Client Contact
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block font-mono text-[9px] uppercase tracking-[0.18em] text-alabaster/55 mb-1.5">
                    Full Name *
                  </label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Claire Laurent"
                    className="w-full h-11 px-4 khora-input-dark text-sm"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[9px] uppercase tracking-[0.18em] text-alabaster/55 mb-1.5">
                    Email Address *
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="client@domain.com"
                    className="w-full h-11 px-4 khora-input-dark text-sm"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[9px] uppercase tracking-[0.18em] text-alabaster/55 mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (212) 555-0194"
                    className="w-full h-11 px-4 khora-input-dark text-sm"
                  />
                </div>
              </div>
            </section>

            <section className="khora-glass-strong p-6 sm:p-8 space-y-5">
              <h2 className="font-mono text-[10px] uppercase tracking-[0.22em] text-coral">
                02 — Delivery Address
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block font-mono text-[9px] uppercase tracking-[0.18em] text-alabaster/55 mb-1.5">
                    Street Address *
                  </label>
                  <input
                    required
                    value={line1}
                    onChange={(e) => setLine1(e.target.value)}
                    placeholder="142 Mercer Street"
                    className="w-full h-11 px-4 khora-input-dark text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-mono text-[9px] uppercase tracking-[0.18em] text-alabaster/55 mb-1.5">
                    Apartment / Suite (Optional)
                  </label>
                  <input
                    value={line2}
                    onChange={(e) => setLine2(e.target.value)}
                    placeholder="Penthouse 4B"
                    className="w-full h-11 px-4 khora-input-dark text-sm"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[9px] uppercase tracking-[0.18em] text-alabaster/55 mb-1.5">
                    City *
                  </label>
                  <input
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="New York"
                    className="w-full h-11 px-4 khora-input-dark text-sm"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[9px] uppercase tracking-[0.18em] text-alabaster/55 mb-1.5">
                    State / Province
                  </label>
                  <input
                    value={stateProvince}
                    onChange={(e) => setStateProvince(e.target.value)}
                    placeholder="NY"
                    className="w-full h-11 px-4 khora-input-dark text-sm"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[9px] uppercase tracking-[0.18em] text-alabaster/55 mb-1.5">
                    Postal Code *
                  </label>
                  <input
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="10012"
                    className="w-full h-11 px-4 khora-input-dark text-sm"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[9px] uppercase tracking-[0.18em] text-alabaster/55 mb-1.5">
                    Country *
                  </label>
                  <select
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="w-full h-11 px-4 bg-obsidian/85 border border-alabaster/16 text-alabaster text-sm outline-none"
                  >
                    <option value="US">United States</option>
                    <option value="FR">France</option>
                    <option value="JP">Japan</option>
                    <option value="GB">United Kingdom</option>
                    <option value="IT">Italy</option>
                    <option value="DE">Germany</option>
                    <option value="AE">United Arab Emirates</option>
                    <option value="EG">Egypt</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-mono text-[9px] uppercase tracking-[0.18em] text-alabaster/55 mb-1.5">
                    Courier Instructions (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Gate code, preferred delivery window, or garment bag instructions."
                    className="w-full p-3 khora-input-dark text-sm resize-none"
                  />
                </div>
              </div>
            </section>

            <section className="khora-glass-strong p-6 sm:p-8 space-y-4">
              <h2 className="font-mono text-[10px] uppercase tracking-[0.22em] text-coral">
                03 — Payment Method
              </h2>
              <div className="space-y-3">
                {providers.map((provider) => {
                  const Icon = PAYMENT_ICONS[provider.method];
                  const selected = paymentMethod === provider.method;
                  return (
                    <label
                      key={provider.method}
                      className={`flex items-start gap-4 p-4 border transition-colors ${
                        provider.enabled
                          ? selected
                            ? "border-coral bg-coral/10 cursor-pointer"
                            : "border-alabaster/14 hover:border-alabaster/35 cursor-pointer"
                          : "border-alabaster/10 opacity-45 cursor-not-allowed"
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment_method"
                        value={provider.method}
                        checked={selected}
                        disabled={!provider.enabled}
                        onChange={() => setPaymentMethod(provider.method)}
                        className="mt-1 accent-coral"
                      />
                      <Icon className="w-5 h-5 text-alabaster shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="font-mono text-[11px] uppercase tracking-[0.16em]">
                          {provider.label}
                        </p>
                        <p className="text-xs text-alabaster/60 mt-1 leading-relaxed">
                          {provider.description}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </section>
          </div>

          <aside className="lg:col-span-5 lg:sticky lg:top-24 khora-glass-strong p-6 sm:p-8 space-y-6">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.22em] text-alabaster/55 border-b border-alabaster/12 pb-4">
              Order Summary ({totals.itemCount} items)
            </h2>

            <ul className="divide-y divide-alabaster/10 max-h-80 overflow-y-auto pr-1">
              {items.map((item) => (
                <li key={item.variantId} className="py-3.5 flex gap-3.5">
                  <div className="relative w-16 h-20 bg-obsidian shrink-0 overflow-hidden">
                    <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-serif text-lg truncate leading-tight">
                      {item.name}
                    </p>
                    <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-alabaster/50 mt-1">
                      {item.colorName} · {item.size} · Qty {item.quantity}
                    </p>
                    <p className="font-mono text-xs mt-2">
                      {formatCurrency(item.unitPriceCents * item.quantity)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="space-y-2.5 pt-4 border-t border-alabaster/12 text-xs">
              <div className="flex justify-between text-alabaster/65">
                <span>Subtotal</span>
                <span className="font-mono text-alabaster">
                  {formatCurrency(totals.subtotalCents)}
                </span>
              </div>
              <div className="flex justify-between text-alabaster/65">
                <span>Insured Courier</span>
                <span className="font-mono text-alabaster">
                  {totals.shippingCents === 0
                    ? "COMPLIMENTARY"
                    : formatCurrency(totals.shippingCents)}
                </span>
              </div>
              <div className="flex justify-between text-alabaster/65">
                <span>Estimated Tax (8%)</span>
                <span className="font-mono text-alabaster">
                  {formatCurrency(totals.taxCents)}
                </span>
              </div>
              <div className="flex justify-between pt-3 border-t border-alabaster/12 text-base font-medium">
                <span className="font-mono text-[11px] uppercase tracking-[0.2em]">
                  Total Due
                </span>
                <span className="font-mono">{formatCurrency(totals.totalCents)}</span>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-coral/15 border border-coral/40 font-mono text-[10px] text-coral">
                {error}
              </div>
            )}

            <Button
              type="submit"
              variant="coral"
              size="lg"
              className="w-full"
              disabled={submitting}
            >
              <Lock className="w-3.5 h-3.5" />
              <span>
                {submitting
                  ? "Confirming Order..."
                  : `Place Order — ${formatCurrency(totals.totalCents)}`}
              </span>
            </Button>

            <p className="text-center font-mono text-[9px] uppercase tracking-[0.18em] text-alabaster/45">
              Authoritative server-verified pricing &amp; atomic stock check
            </p>
          </aside>
        </form>
      </div>
    </div>
  );
}

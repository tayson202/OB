"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight, CheckCircle2, PackageCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { formatCurrency } from "@/lib/utils";

interface OrderReceipt {
  order_number: string;
  subtotal_cents: number;
  shipping_cents: number;
  tax_cents: number;
  total_cents: number;
  email: string;
  customer_name: string;
  customer_phone: string;
  payment_method: string;
  payment_instructions?: string;
  shipping_address?: {
    line1: string;
    line2?: string;
    city: string;
    state_province?: string;
    postal_code: string;
    country_code: string;
  };
  items?: {
    product_name: string;
    variant_label: string;
    sku: string;
    quantity: number;
    line_total_cents: number;
  }[];
}

export default function OrderConfirmationPage() {
  const params = useParams<{ orderNumber: string }>();
  const orderNumber = params?.orderNumber ?? "";
  const [receipt] = useState<OrderReceipt | null>(() => {
    if (typeof window === "undefined" || !orderNumber) return null;
    try {
      const raw = sessionStorage.getItem(`khora-order-${orderNumber}`);
      return raw ? (JSON.parse(raw) as OrderReceipt) : null;
    } catch {
      return null;
    }
  });

  return (
    <div className="pt-28 pb-24 min-h-screen text-alabaster">
      <div className="khora-container max-w-2xl">
        <div className="khora-glass-strong p-8 sm:p-12 space-y-8">
          <div className="flex items-start gap-4 border-b border-alabaster/12 pb-6">
            <CheckCircle2 className="w-8 h-8 text-coral shrink-0 mt-0.5" />
            <div className="space-y-2">
              <SectionLabel tone="dark">Acquisition Confirmed</SectionLabel>
              <h1 className="font-serif text-4xl sm:text-5xl leading-tight">
                Thank you for your order.
              </h1>
              <p className="font-mono text-xs text-alabaster/65">
                Reference: <strong className="text-alabaster">{orderNumber}</strong>
              </p>
            </div>
          </div>

          {receipt ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
                <div className="space-y-1">
                  <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-alabaster/45">
                    Client
                  </p>
                  <p className="font-medium">{receipt.customer_name}</p>
                  <p className="text-alabaster/65">{receipt.email}</p>
                  <p className="text-alabaster/65">{receipt.customer_phone}</p>
                </div>
                {receipt.shipping_address && (
                  <div className="space-y-1">
                    <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-alabaster/45">
                      Delivery Address
                    </p>
                    <p>{receipt.shipping_address.line1}</p>
                    {receipt.shipping_address.line2 && (
                      <p>{receipt.shipping_address.line2}</p>
                    )}
                    <p className="text-alabaster/65">
                      {receipt.shipping_address.city}{" "}
                      {receipt.shipping_address.state_province}{" "}
                      {receipt.shipping_address.postal_code},{" "}
                      {receipt.shipping_address.country_code}
                    </p>
                  </div>
                )}
              </div>

              {receipt.items && receipt.items.length > 0 && (
                <ul className="divide-y divide-alabaster/10 border-t border-alabaster/12 pt-4">
                  {receipt.items.map((item) => (
                    <li key={item.sku} className="py-3 flex justify-between gap-4 text-sm">
                      <div>
                        <p className="font-serif text-lg">{item.product_name}</p>
                        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-alabaster/50">
                          {item.variant_label} · Qty {item.quantity}
                        </p>
                      </div>
                      <span className="font-mono text-xs">
                        {formatCurrency(item.line_total_cents)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="border-t border-alabaster/12 pt-4 space-y-2 text-xs">
                <div className="flex justify-between text-alabaster/65">
                  <span>Subtotal</span>
                  <span className="font-mono text-alabaster">
                    {formatCurrency(receipt.subtotal_cents)}
                  </span>
                </div>
                <div className="flex justify-between text-alabaster/65">
                  <span>Courier</span>
                  <span className="font-mono text-alabaster">
                    {receipt.shipping_cents === 0
                      ? "COMPLIMENTARY"
                      : formatCurrency(receipt.shipping_cents)}
                  </span>
                </div>
                <div className="flex justify-between text-alabaster/65">
                  <span>Tax</span>
                  <span className="font-mono text-alabaster">
                    {formatCurrency(receipt.tax_cents)}
                  </span>
                </div>
                <div className="flex justify-between pt-2.5 border-t border-alabaster/12 font-medium text-base">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em]">
                    Total Due (COD)
                  </span>
                  <span className="font-mono">{formatCurrency(receipt.total_cents)}</span>
                </div>
              </div>

              <div className="p-4 bg-alabaster/6 border border-alabaster/12 flex items-start gap-3">
                <PackageCheck className="w-5 h-5 text-coral shrink-0 mt-0.5" />
                <p className="text-xs text-alabaster/70 leading-relaxed">
                  {receipt.payment_instructions ??
                    "Payment will be collected upon insured courier delivery."}
                </p>
              </div>
            </>
          ) : (
            <p className="text-sm text-alabaster/70 leading-relaxed">
              Your order reference <strong>{orderNumber}</strong> has been
              recorded. Signed-in clients can view complete historical receipts
              inside their account portal.
            </p>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/collections">
              <Button variant="coral" size="md">
                <span>Return to Sanctuary</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/account">
              <Button variant="outline-light" size="md">
                View Account Orders
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

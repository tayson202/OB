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
  mode?: string;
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
  const [receipt, setReceipt] = useState<OrderReceipt | null>(() => {
    if (typeof window === "undefined" || !orderNumber) return null;
    try {
      const raw = sessionStorage.getItem(`khora-order-${orderNumber}`);
      return raw ? (JSON.parse(raw) as OrderReceipt) : null;
    } catch {
      return null;
    }
  });
  void setReceipt;

  return (
    <div className="pt-28 pb-24 bg-alabaster min-h-screen">
      <div className="khora-container max-w-2xl">
        <div className="bg-paper border border-sand-dark p-8 sm:p-12 space-y-8">
          <div className="flex items-start gap-4 border-b border-sand-dark pb-6">
            <CheckCircle2 className="w-8 h-8 text-coral shrink-0 mt-0.5" />
            <div className="space-y-2">
              <SectionLabel>Acquisition Confirmed</SectionLabel>
              <h1 className="font-serif text-4xl sm:text-5xl text-ink leading-tight">
                Thank you for your order.
              </h1>
              <p className="font-mono text-xs text-ink-muted">
                Reference: <strong className="text-ink">{orderNumber}</strong>
              </p>
            </div>
          </div>

          {receipt ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
                <div className="space-y-1">
                  <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink-subtle">
                    Client
                  </p>
                  <p className="text-ink font-medium">{receipt.customer_name}</p>
                  <p className="text-ink-muted">{receipt.email}</p>
                  <p className="text-ink-muted">{receipt.customer_phone}</p>
                </div>

                {receipt.shipping_address && (
                  <div className="space-y-1">
                    <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink-subtle">
                      Delivery Address
                    </p>
                    <p className="text-ink">{receipt.shipping_address.line1}</p>
                    {receipt.shipping_address.line2 && (
                      <p className="text-ink">{receipt.shipping_address.line2}</p>
                    )}
                    <p className="text-ink-muted">
                      {receipt.shipping_address.city}{" "}
                      {receipt.shipping_address.state_province}{" "}
                      {receipt.shipping_address.postal_code},{" "}
                      {receipt.shipping_address.country_code}
                    </p>
                  </div>
                )}
              </div>

              {receipt.items && receipt.items.length > 0 && (
                <div className="border-t border-sand-dark pt-5 space-y-3">
                  <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink-subtle">
                    Garments Reserved
                  </p>
                  <ul className="divide-y divide-sand-dark">
                    {receipt.items.map((item) => (
                      <li
                        key={item.sku}
                        className="py-3 flex justify-between gap-4 text-sm"
                      >
                        <div>
                          <p className="font-serif text-lg text-ink">
                            {item.product_name}
                          </p>
                          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-ink-subtle">
                            {item.variant_label} · Qty {item.quantity}
                          </p>
                        </div>
                        <span className="font-mono text-xs text-ink">
                          {formatCurrency(item.line_total_cents)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="border-t border-sand-dark pt-5 space-y-2 text-xs">
                <div className="flex justify-between text-ink-muted">
                  <span>Subtotal</span>
                  <span className="font-mono text-ink">
                    {formatCurrency(receipt.subtotal_cents)}
                  </span>
                </div>
                <div className="flex justify-between text-ink-muted">
                  <span>Courier</span>
                  <span className="font-mono text-ink">
                    {receipt.shipping_cents === 0
                      ? "COMPLIMENTARY"
                      : formatCurrency(receipt.shipping_cents)}
                  </span>
                </div>
                <div className="flex justify-between text-ink-muted">
                  <span>Tax</span>
                  <span className="font-mono text-ink">
                    {formatCurrency(receipt.tax_cents)}
                  </span>
                </div>
                <div className="flex justify-between pt-2.5 border-t border-sand-dark font-medium text-base text-ink">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em]">
                    Total Due (COD)
                  </span>
                  <span className="font-mono">
                    {formatCurrency(receipt.total_cents)}
                  </span>
                </div>
              </div>

              <div className="p-4 bg-sand/60 border border-sand-dark flex items-start gap-3">
                <PackageCheck className="w-5 h-5 text-coral shrink-0 mt-0.5" />
                <p className="text-xs text-ink-muted leading-relaxed">
                  {receipt.payment_instructions ??
                    "Payment will be collected upon insured courier delivery."}
                </p>
              </div>
            </>
          ) : (
            <p className="text-sm text-ink-muted leading-relaxed">
              Your order reference <strong>{orderNumber}</strong> has been
              recorded. Signed-in clients can view complete historical receipts
              inside their account portal.
            </p>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/collections">
              <Button variant="primary" size="md">
                <span>Return to Archive</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/account">
              <Button variant="outline" size="md">
                View Account Orders
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

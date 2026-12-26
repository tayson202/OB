import { NextRequest, NextResponse } from "next/server";
import { createOrderSchema } from "@/lib/validation/schemas";
import { PAYMENT_PROVIDERS } from "@/lib/payments/adapter";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "@/lib/supabase/server";
import { buildSeedProductsWithDetails } from "@/lib/catalog/seed-data";
import {
  generateOrderNumber,
  hasServiceRoleKey,
  isSupabaseConfigured,
} from "@/lib/utils";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid checkout payload.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const payload = parsed.data;
    const provider = PAYMENT_PROVIDERS[payload.payment_method];
    if (!provider || !provider.enabled) {
      return NextResponse.json(
        { error: "Selected payment method is not yet available." },
        { status: 400 }
      );
    }

    const orderNumber = generateOrderNumber();

    // Production path: Supabase atomic order creation (server-only service_role)
    if (isSupabaseConfigured() && hasServiceRoleKey()) {
      const serverClient = await createSupabaseServerClient();
      const adminClient = createSupabaseAdminClient();
      if (!adminClient) {
        return NextResponse.json(
          { error: "Order service unavailable." },
          { status: 500 }
        );
      }

      const authUser = serverClient
        ? (await serverClient.auth.getUser()).data.user
        : null;

      const { data, error } = await adminClient.rpc("create_order_atomic", {
        p_order_number: orderNumber,
        p_user_id: authUser?.id ?? null,
        p_guest_email: payload.email.toLowerCase(),
        p_customer_name: payload.customer_name,
        p_customer_phone: payload.customer_phone,
        p_shipping_address: payload.shipping_address,
        p_payment_method: payload.payment_method,
        p_notes: payload.notes ?? null,
        p_items: payload.items,
      });

      if (error) {
        return NextResponse.json(
          { error: error.message || "Unable to complete order." },
          { status: 409 }
        );
      }

      const paymentIntent = await provider.createPaymentIntent({
        orderNumber,
        amountCents: data.total_cents,
        currency: "USD",
        customerEmail: payload.email,
        method: payload.payment_method,
      });

      return NextResponse.json({
        ok: true,
        mode: "supabase",
        order: {
          ...data,
          email: payload.email,
          customer_name: payload.customer_name,
          customer_phone: payload.customer_phone,
          shipping_address: payload.shipping_address,
          payment_method: payload.payment_method,
          payment_instructions: paymentIntent.instructions,
        },
      });
    }

    // Local preview path (authoritative recalculation against catalog seed)
    const catalog = buildSeedProductsWithDetails();
    let subtotalCents = 0;
    const summaryItems = [];

    for (const reqItem of payload.items) {
      let foundVariant = null;
      let foundProduct = null;
      for (const p of catalog) {
        const v = p.variants.find((vt) => vt.id === reqItem.variant_id);
        if (v) {
          foundVariant = v;
          foundProduct = p;
          break;
        }
      }
      if (!foundVariant || !foundProduct) {
        return NextResponse.json(
          { error: "One or more items in your bag are no longer available." },
          { status: 404 }
        );
      }
      if (foundVariant.stock_quantity < reqItem.quantity) {
        return NextResponse.json(
          {
            error: `Insufficient stock for ${foundProduct.name} (${foundVariant.size}).`,
          },
          { status: 409 }
        );
      }

      const unitPriceCents =
        foundVariant.price_override_cents ?? foundProduct.base_price_cents;
      const lineTotalCents = unitPriceCents * reqItem.quantity;
      subtotalCents += lineTotalCents;

      summaryItems.push({
        product_name: foundProduct.name,
        variant_label: `${foundVariant.color_name} / ${foundVariant.size}`,
        sku: foundVariant.sku,
        unit_price_cents: unitPriceCents,
        quantity: reqItem.quantity,
        line_total_cents: lineTotalCents,
        image_url:
          foundProduct.images[0]?.url ?? "/images/capsule-obsidian.jpg",
      });
    }

    const shippingCents = subtotalCents >= 150000 ? 0 : 4500;
    const taxCents = Math.round(subtotalCents * 0.08);
    const totalCents = subtotalCents + shippingCents + taxCents;

    const paymentIntent = await provider.createPaymentIntent({
      orderNumber,
      amountCents: totalCents,
      currency: "USD",
      customerEmail: payload.email,
      method: payload.payment_method,
    });

    return NextResponse.json({
      ok: true,
      mode: "local-preview",
      order: {
        order_number: orderNumber,
        subtotal_cents: subtotalCents,
        shipping_cents: shippingCents,
        tax_cents: taxCents,
        total_cents: totalCents,
        email: payload.email,
        customer_name: payload.customer_name,
        customer_phone: payload.customer_phone,
        shipping_address: payload.shipping_address,
        payment_method: payload.payment_method,
        payment_instructions: paymentIntent.instructions,
        items: summaryItems,
        created_at: new Date().toISOString(),
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to process checkout request." },
      { status: 400 }
    );
  }
}

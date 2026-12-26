import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { adminProductSchema } from "@/lib/validation/schemas";

export async function POST(request: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.authorized) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = adminProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid product data." },
        { status: 400 }
      );
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ error: "DB unavailable" }, { status: 500 });
    }

    const { stock_quantity, image_url, id: _unusedId, ...productFields } = parsed.data;
    void _unusedId;

    const { data: product, error } = await supabase
      .from("products")
      .insert(productFields)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    // Create default image row if provided
    if (image_url) {
      await supabase.from("product_images").insert({
        product_id: product.id,
        url: image_url,
        alt_text: product.name,
        finish_key: product.default_finish,
        sort_order: 0,
        is_primary: true,
      });
    }

    // Create starter variants for standard sizes so the piece is immediately purchasable
    const starterStock = stock_quantity ?? 5;
    await supabase.from("product_variants").insert(
      ["S", "M", "L"].map((size) => ({
        product_id: product.id,
        sku: `${product.sku}-${size}`,
        color_name:
          product.default_finish === "liquid-chrome"
            ? "Liquid Chrome"
            : product.default_finish === "slate-navy"
              ? "Midnight Navy"
              : "Obsidian Wool",
        color_hex:
          product.default_finish === "liquid-chrome"
            ? "#96A0AC"
            : product.default_finish === "slate-navy"
              ? "#16253A"
              : "#14171D",
        finish_key: product.default_finish,
        size,
        stock_quantity: starterStock,
      }))
    );

    return NextResponse.json({ ok: true, product });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.authorized) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ error: "DB unavailable" }, { status: 500 });
    }

    // Optional direct variant stock update
    if (body.variant_id && typeof body.stock_quantity === "number") {
      const { error } = await supabase
        .from("product_variants")
        .update({ stock_quantity: Math.max(0, Math.floor(body.stock_quantity)) })
        .eq("id", body.variant_id);
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      return NextResponse.json({ ok: true });
    }

    const parsed = adminProductSchema.safeParse(body);
    if (!parsed.success || !parsed.data.id) {
      return NextResponse.json(
        { error: parsed.error?.issues[0]?.message ?? "Product ID required." },
        { status: 400 }
      );
    }

    const { id, stock_quantity: _unusedStock, image_url: _unusedImg, ...fields } = parsed.data;
    void _unusedStock;
    void _unusedImg;

    const { data, error } = await supabase
      .from("products")
      .update(fields)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true, product: data });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.authorized) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing product id" }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "DB unavailable" }, { status: 500 });
  }

  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}

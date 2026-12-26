import { NextRequest, NextResponse } from "next/server";
import { atelierViewingSchema } from "@/lib/validation/schemas";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/utils";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = atelierViewingSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid viewing request." },
        { status: 400 }
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json({
        ok: true,
        mode: "local-preview",
        message: "Validated locally. Connect Supabase to persist requests.",
      });
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Database client unavailable." },
        { status: 500 }
      );
    }

    const { error } = await supabase.from("atelier_viewings").insert({
      full_name: parsed.data.full_name,
      email: parsed.data.email.toLowerCase(),
      phone: parsed.data.phone ?? null,
      city: parsed.data.city,
      preferred_date: parsed.data.preferred_date || null,
      notes: parsed.data.notes ?? null,
    });

    if (error) {
      return NextResponse.json(
        { error: "Could not save viewing request." },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, mode: "supabase" });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}

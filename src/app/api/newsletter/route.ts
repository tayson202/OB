import { NextRequest, NextResponse } from "next/server";
import { newsletterSchema } from "@/lib/validation/schemas";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/utils";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = newsletterSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid email address." },
        { status: 400 }
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json({
        ok: true,
        mode: "local-preview",
        message: "Validated locally. Connect Supabase to persist subscribers.",
      });
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Database client unavailable." },
        { status: 500 }
      );
    }

    const { error } = await supabase.from("newsletter_subscribers").insert({
      email: parsed.data.email.toLowerCase(),
      source: parsed.data.source,
    });

    if (error) {
      // Unique constraint duplicate email is treated gracefully as success
      if (error.code === "23505") {
        return NextResponse.json({
          ok: true,
          mode: "supabase",
          message: "You are already subscribed to Private Dispatch.",
        });
      }
      return NextResponse.json(
        { error: "Unable to save subscription right now." },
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

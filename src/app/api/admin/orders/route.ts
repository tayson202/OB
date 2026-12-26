import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { adminOrderStatusSchema } from "@/lib/validation/schemas";

export async function PATCH(request: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.authorized) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const orderId = body.order_id as string | undefined;
    const parsed = adminOrderStatusSchema.safeParse(body);

    if (!orderId || !parsed.success) {
      return NextResponse.json(
        { error: parsed.error?.issues[0]?.message ?? "Order ID and status required." },
        { status: 400 }
      );
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ error: "DB unavailable" }, { status: 500 });
    }

    const updateFields: Record<string, string> = { status: parsed.data.status };
    if (parsed.data.payment_status) {
      updateFields.payment_status = parsed.data.payment_status;
    }

    const { data, error } = await supabase
      .from("orders")
      .update(updateFields)
      .eq("id", orderId)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ ok: true, order: data });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

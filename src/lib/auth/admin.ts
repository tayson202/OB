import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/utils";

export interface AdminAuthResult {
  authorized: boolean;
  configured: boolean;
  userId: string | null;
  email: string | null;
  reason?: string;
}

export async function requireAdmin(): Promise<AdminAuthResult> {
  if (!isSupabaseConfigured()) {
    return {
      authorized: false,
      configured: false,
      userId: null,
      email: null,
      reason: "supabase_not_configured",
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      authorized: false,
      configured: true,
      userId: null,
      email: null,
      reason: "client_unavailable",
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      authorized: false,
      configured: true,
      userId: null,
      email: null,
      reason: "unauthenticated",
    };
  }

  // Always authorize via public.profiles.role (never raw_user_meta_data)
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    return {
      authorized: false,
      configured: true,
      userId: user.id,
      email: user.email ?? null,
      reason: "forbidden",
    };
  }

  return {
    authorized: true,
    configured: true,
    userId: user.id,
    email: user.email ?? null,
  };
}

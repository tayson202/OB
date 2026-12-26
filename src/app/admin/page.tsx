import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { requireAdmin } from "@/lib/auth/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { Button } from "@/components/ui/Button";
import { SectionLabel } from "@/components/ui/SectionLabel";
import type {
  CategoryRecord,
  OrderWithItems,
  ProductWithDetails,
} from "@/types/database";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Console",
};

export default async function AdminPage() {
  const auth = await requireAdmin();

  if (!auth.configured) {
    return (
      <div className="pt-28 pb-24 bg-alabaster text-ink min-h-screen">
        <div className="khora-container max-w-2xl">
          <div className="bg-paper border border-sand-dark p-10 space-y-5">
            <SectionLabel>Protected Admin Console</SectionLabel>
            <h1 className="font-serif text-4xl text-ink">
              Connect Supabase to Unlock Admin Operations
            </h1>
            <p className="text-sm text-ink-muted leading-relaxed">
              The Admin Console enforces server-side Supabase authentication and
              Row Level Security checking{" "}
              <code className="font-mono text-xs bg-sand px-1">
                profiles.role = &apos;admin&apos;
              </code>
              . Add your keys to{" "}
              <code className="font-mono text-xs bg-sand px-1">.env.local</code>,
              run{" "}
              <code className="font-mono text-xs bg-sand px-1">
                supabase/migrations/20261227000001_initial_schema.sql
              </code>{" "}
              and{" "}
              <code className="font-mono text-xs bg-sand px-1">
                supabase/seed.sql
              </code>
              , then promote your user profile to{" "}
              <code className="font-mono text-xs bg-sand px-1">admin</code>.
            </p>
            <div className="flex gap-3 pt-2">
              <Link href="/">
                <Button variant="primary">Return to Flagship</Button>
              </Link>
              <Link href="/auth">
                <Button variant="outline">Auth Portal</Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!auth.authorized) {
    return (
      <div className="pt-28 pb-24 bg-alabaster text-ink min-h-screen">
        <div className="khora-container max-w-lg">
          <div className="bg-paper border border-sand-dark p-10 text-center space-y-5">
            <ShieldAlert className="w-10 h-10 text-coral mx-auto" />
            <h1 className="font-serif text-3xl text-ink">
              Administrator Access Required
            </h1>
            <p className="text-sm text-ink-muted">
              {auth.reason === "unauthenticated"
                ? "Please sign in with an administrator account to manage inventory and orders."
                : `Your account (${auth.email}) does not have administrator privileges.`}
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <Link href="/auth?redirect=/admin">
                <Button variant="primary">Sign In</Button>
              </Link>
              <Link href="/">
                <Button variant="outline">Home</Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const supabase = await createSupabaseServerClient();
  const [
    { data: products },
    { data: categories },
    { data: orders },
    { count: subscriberCount },
  ] = await Promise.all([
    supabase!
      .from("products")
      .select(
        "*, category:categories(*), variants:product_variants(*), images:product_images(*)"
      )
      .order("created_at", { ascending: false }),
    supabase!.from("categories").select("*").order("sort_order", { ascending: true }),
    supabase!
      .from("orders")
      .select("*, items:order_items(*)")
      .order("created_at", { ascending: false }),
    supabase!
      .from("newsletter_subscribers")
      .select("id", { count: "exact", head: true }),
  ]);

  return (
    <AdminDashboardClient
      initialProducts={(products as ProductWithDetails[]) ?? []}
      initialCategories={(categories as CategoryRecord[]) ?? []}
      initialOrders={(orders as OrderWithItems[]) ?? []}
      adminEmail={auth.email ?? ""}
      subscriberCount={subscriberCount ?? 0}
    />
  );
}

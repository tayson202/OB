import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatCurrency, isSupabaseConfigured } from "@/lib/utils";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Button } from "@/components/ui/Button";
import { SignOutButton } from "@/components/auth/SignOutButton";
import type { OrderWithItems } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  if (!isSupabaseConfigured()) {
    return (
      <div className="pt-28 pb-24 bg-alabaster min-h-screen">
        <div className="khora-container max-w-2xl">
          <div className="bg-paper border border-sand-dark p-10 space-y-5">
            <SectionLabel>Client Portal</SectionLabel>
            <h1 className="font-serif text-4xl text-ink">
              Supabase Connection Pending
            </h1>
            <p className="text-sm text-ink-muted leading-relaxed">
              Account authentication, saved addresses, and order history connect
              directly to Supabase PostgreSQL with Row Level Security. Configure
              your environment keys in{" "}
              <code className="font-mono text-xs bg-sand px-1.5 py-0.5">
                .env.local
              </code>{" "}
              and apply the migrations inside{" "}
              <code className="font-mono text-xs bg-sand px-1.5 py-0.5">
                supabase/migrations/
              </code>
              .
            </p>
            <div className="flex gap-3 pt-2">
              <Link href="/collections">
                <Button variant="primary">Explore Collections</Button>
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

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/auth");

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth?redirect=/account");
  }

  const [{ data: profile }, { data: orders }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase
      .from("orders")
      .select("*, items:order_items(*)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  const orderList = (orders as OrderWithItems[]) ?? [];

  return (
    <div className="pt-28 pb-24 bg-alabaster min-h-screen">
      <div className="khora-container space-y-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-sand-dark pb-6">
          <div className="space-y-2">
            <SectionLabel>Client Portal</SectionLabel>
            <h1 className="font-serif text-4xl sm:text-5xl text-ink">
              {profile?.full_name || user.email}
            </h1>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-subtle">
              {user.email} · Role: {profile?.role ?? "customer"}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {profile?.role === "admin" && (
              <Link href="/admin">
                <Button variant="coral" size="sm">
                  Admin Console
                </Button>
              </Link>
            )}
            <SignOutButton />
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="font-serif text-3xl text-ink">Order History</h2>

          {orderList.length === 0 ? (
            <div className="bg-paper border border-sand-dark p-12 text-center space-y-4">
              <p className="font-serif text-2xl text-ink">No acquisitions yet</p>
              <p className="text-sm text-ink-muted">
                Once you place an order, your numbered edition records will
                appear here.
              </p>
              <Link href="/collections">
                <Button variant="primary" size="sm">
                  Explore Archive
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orderList.map((order) => (
                <div
                  key={order.id}
                  className="bg-paper border border-sand-dark p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand-dark pb-4">
                    <div>
                      <p className="font-mono text-xs font-medium text-ink">
                        {order.order_number}
                      </p>
                      <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink-subtle">
                        {new Date(order.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="px-2.5 py-1 bg-sand font-mono text-[9px] uppercase tracking-[0.2em] text-ink">
                        {order.status}
                      </span>
                      <span className="font-mono text-sm font-medium text-ink">
                        {formatCurrency(order.total_cents, order.currency)}
                      </span>
                    </div>
                  </div>
                  <ul className="space-y-2 text-sm">
                    {order.items.map((item) => (
                      <li
                        key={item.id}
                        className="flex justify-between text-ink-muted"
                      >
                        <span>
                          {item.product_name} — {item.variant_label} ×{" "}
                          {item.quantity}
                        </span>
                        <span className="font-mono text-xs text-ink">
                          {formatCurrency(item.line_total_cents)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

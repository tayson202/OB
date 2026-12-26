import Link from "next/link";
import { KhoraLogo } from "@/components/layout/KhoraLogo";
import { NewsletterForm } from "@/components/layout/NewsletterForm";

export function Footer() {
  return (
    <footer className="bg-alabaster border-t border-sand-dark">
      <div className="khora-container py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-10">
          <div className="md:col-span-4 space-y-5">
            <KhoraLogo tone="dark" />
            <p className="text-sm text-ink-muted leading-relaxed max-w-xs">
              Digital Couture &amp; Architectural Outerwear engineered in 3D
              before a single bolt of Japanese wool is cut. Ateliers in Paris,
              Tokyo, and New York.
            </p>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-subtle">
              Autumn / Winter 2026 — Edition 04
            </p>
          </div>

          <div className="md:col-span-2 space-y-4">
            <h3 className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-subtle">
              Flagship
            </h3>
            <ul className="space-y-2.5 text-sm text-ink-muted">
              <li>
                <Link href="/collections" className="hover:text-ink transition-colors">
                  3D Collections
                </Link>
              </li>
              <li>
                <Link href="/#studio" className="hover:text-ink transition-colors">
                  Interactive Studio
                </Link>
              </li>
              <li>
                <Link href="/atelier" className="hover:text-ink transition-colors">
                  Brand Story &amp; Atelier
                </Link>
              </li>
              <li>
                <Link href="/checkout" className="hover:text-ink transition-colors">
                  Checkout
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-4">
            <h3 className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-subtle">
              Clienteling
            </h3>
            <ul className="space-y-2.5 text-sm text-ink-muted">
              <li>
                <Link href="/atelier#viewing" className="hover:text-ink transition-colors">
                  Private Appointments
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-ink transition-colors">
                  Order Tracking
                </Link>
              </li>
              <li>
                <Link href="/auth" className="hover:text-ink transition-colors">
                  Client Sign In
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-ink transition-colors">
                  Admin Console
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-4">
            <h3 className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-subtle">
              Private Dispatch
            </h3>
            <p className="text-sm text-ink-muted leading-relaxed">
              Receive numbered edition release invitations, 3D lookbook
              previews, and private salon schedules.
            </p>
            <NewsletterForm source="footer" />
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-sand-dark flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-subtle">
          <p>© {new Date().getFullYear()} KHORA Atelier. All Rights Reserved.</p>
          <p>Paris · Tokyo · New York</p>
        </div>
      </div>
    </footer>
  );
}

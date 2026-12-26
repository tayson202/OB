"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { KhoraLogo } from "@/components/layout/KhoraLogo";
import { NewsletterForm } from "@/components/layout/NewsletterForm";

export function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="border-t border-alabaster/12 bg-obsidian/55 backdrop-blur-xl text-alabaster">
      <div className="khora-container py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-10">
          <div className="md:col-span-4 space-y-5">
            <KhoraLogo tone="light" />
            <p className="text-sm text-alabaster/65 leading-relaxed max-w-xs">
              Digital Couture &amp; Architectural Outerwear living inside a
              continuous real-time 3D WebGL universe. Ateliers in Paris, Tokyo,
              and New York.
            </p>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-coral">
              Autumn / Winter 2026 — Edition 04
            </p>
          </div>

          <div className="md:col-span-2 space-y-4">
            <h3 className="font-mono text-[10px] uppercase tracking-[0.24em] text-alabaster/45">
              Spaces
            </h3>
            <ul className="space-y-2.5 text-sm text-alabaster/70">
              <li>
                <Link href="/collections" className="hover:text-alabaster transition-colors">
                  Capsule Sanctuary
                </Link>
              </li>
              <li>
                <Link href="/#studio" className="hover:text-alabaster transition-colors">
                  3D Studio Chamber
                </Link>
              </li>
              <li>
                <Link href="/atelier" className="hover:text-alabaster transition-colors">
                  Horizon Atelier
                </Link>
              </li>
              <li>
                <Link href="/checkout" className="hover:text-alabaster transition-colors">
                  Checkout
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-4">
            <h3 className="font-mono text-[10px] uppercase tracking-[0.24em] text-alabaster/45">
              Clienteling
            </h3>
            <ul className="space-y-2.5 text-sm text-alabaster/70">
              <li>
                <Link href="/atelier#viewing" className="hover:text-alabaster transition-colors">
                  Private Appointments
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-alabaster transition-colors">
                  Order Tracking
                </Link>
              </li>
              <li>
                <Link href="/auth" className="hover:text-alabaster transition-colors">
                  Client Sign In
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-alabaster transition-colors">
                  Admin Console
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-4">
            <h3 className="font-mono text-[10px] uppercase tracking-[0.24em] text-alabaster/45">
              Private Dispatch
            </h3>
            <p className="text-sm text-alabaster/65 leading-relaxed">
              Receive numbered edition invitations, real-time 3D lookbook
              portals, and private salon schedules.
            </p>
            <NewsletterForm source="footer" tone="dark" />
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-alabaster/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.2em] text-alabaster/45">
          <p>© {new Date().getFullYear()} KHORA Atelier. All Rights Reserved.</p>
          <p>Real-Time WebGL Universe · Paris · Tokyo · New York</p>
        </div>
      </div>
    </footer>
  );
}

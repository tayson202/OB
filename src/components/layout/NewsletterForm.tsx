"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, Check } from "lucide-react";
import { useUIStore } from "@/lib/store/ui";

export function NewsletterForm({
  source = "footer",
  tone = "light",
}: {
  source?: string;
  tone?: "light" | "dark";
}) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pushToast = useUIStore((s) => s.pushToast);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!email.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), source }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Unable to subscribe.");
        return;
      }
      setDone(true);
      setEmail("");
      pushToast({
        title: "Dispatch Registered",
        description:
          json.mode === "local-preview"
            ? "Validated locally. Connect Supabase to persist subscribers."
            : "You are inscribed for upcoming KHORA numbered editions.",
        tone: "accent",
      });
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div
        className={`flex items-center gap-2.5 py-3 px-4 border font-mono text-[10px] uppercase tracking-[0.2em] ${
          tone === "dark"
            ? "border-alabaster/25 text-alabaster bg-alabaster/5"
            : "border-navy/20 text-navy bg-sand/60"
        }`}
      >
        <Check className="w-3.5 h-3.5 text-coral" />
        <span>Subscribed to Private Dispatch</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2.5" noValidate>
      <div className="flex">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="client@domain.com"
          aria-label="Email address for Private Dispatch"
          className={`flex-1 min-w-0 h-11 px-4 text-sm border outline-none transition-colors ${
            tone === "dark"
              ? "bg-alabaster/5 border-alabaster/20 text-alabaster placeholder:text-alabaster/40 focus:border-coral"
              : "bg-paper border-sand-dark text-ink placeholder:text-ink-subtle focus:border-navy"
          }`}
        />
        <button
          type="submit"
          disabled={loading}
          className={`h-11 px-5 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] transition-colors cursor-pointer disabled:opacity-50 shrink-0 ${
            tone === "dark"
              ? "bg-coral text-alabaster hover:bg-coral-hover"
              : "bg-navy text-alabaster hover:bg-navy-soft"
          }`}
        >
          <span>{loading ? "..." : "Join"}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
      {error && (
        <p className="font-mono text-[10px] text-coral tracking-wide">{error}</p>
      )}
    </form>
  );
}

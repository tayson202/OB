"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { AlertCircle, ArrowRight, ShieldCheck } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { useUIStore } from "@/lib/store/ui";

function AuthFormInner() {
  const router = useRouter();
  const params = useSearchParams();
  const redirect = params.get("redirect") || "/account";
  const pushToast = useUIStore((s) => s.pushToast);

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const configured = isSupabaseConfigured();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (!configured) {
      setError(
        "Supabase credentials are not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to .env.local to activate authentication."
      );
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    setLoading(true);
    try {
      if (mode === "signin") {
        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInErr) {
          setError(signInErr.message);
          return;
        }
        pushToast({ title: "Signed In", description: email });
        router.push(redirect);
        router.refresh();
      } else {
        const { error: signUpErr } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName },
            emailRedirectTo: `${window.location.origin}/api/auth/callback?next=${encodeURIComponent(redirect)}`,
          },
        });
        if (signUpErr) {
          setError(signUpErr.message);
          return;
        }
        setMessage(
          "Account created. Please check your inbox to verify your email address."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-paper border border-sand-dark p-8 sm:p-10 space-y-7">
      <div className="space-y-2 border-b border-sand-dark pb-5">
        <SectionLabel>Client Portal</SectionLabel>
        <h1 className="font-serif text-4xl text-ink">
          {mode === "signin" ? "Welcome Back" : "Create Account"}
        </h1>
      </div>

      {!configured && (
        <div className="p-4 bg-sand/70 border border-sand-dark flex items-start gap-3 text-xs text-ink-muted">
          <AlertCircle className="w-4 h-4 text-coral shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            Running in local preview mode. Copy{" "}
            <code className="font-mono text-[11px] bg-paper px-1">.env.example</code>{" "}
            to{" "}
            <code className="font-mono text-[11px] bg-paper px-1">.env.local</code>{" "}
            with your Supabase project keys to enable live authentication and
            PostgreSQL persistence.
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 border border-sand-dark">
        <button
          type="button"
          onClick={() => {
            setMode("signin");
            setError(null);
            setMessage(null);
          }}
          className={`h-10 font-mono text-[10px] uppercase tracking-[0.2em] cursor-pointer ${
            mode === "signin"
              ? "bg-navy text-alabaster"
              : "bg-paper text-ink-muted"
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("signup");
            setError(null);
            setMessage(null);
          }}
          className={`h-10 font-mono text-[10px] uppercase tracking-[0.2em] cursor-pointer ${
            mode === "signup"
              ? "bg-navy text-alabaster"
              : "bg-paper text-ink-muted"
          }`}
        >
          Register
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === "signup" && (
          <div>
            <label className="block font-mono text-[9px] uppercase tracking-[0.18em] text-ink-subtle mb-1.5">
              Full Name
            </label>
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Claire Laurent"
              className="w-full h-11 px-4 border border-sand-dark bg-alabaster/40 text-sm outline-none focus:border-navy"
            />
          </div>
        )}
        <div>
          <label className="block font-mono text-[9px] uppercase tracking-[0.18em] text-ink-subtle mb-1.5">
            Email Address
          </label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="client@domain.com"
            className="w-full h-11 px-4 border border-sand-dark bg-alabaster/40 text-sm outline-none focus:border-navy"
          />
        </div>
        <div>
          <label className="block font-mono text-[9px] uppercase tracking-[0.18em] text-ink-subtle mb-1.5">
            Password
          </label>
          <input
            required
            type="password"
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full h-11 px-4 border border-sand-dark bg-alabaster/40 text-sm outline-none focus:border-navy"
          />
        </div>

        {error && (
          <p className="p-3 bg-coral/10 border border-coral/30 font-mono text-[10px] text-coral leading-relaxed">
            {error}
          </p>
        )}
        {message && (
          <p className="p-3 bg-sand/70 border border-sand-dark font-mono text-[10px] text-ink leading-relaxed">
            {message}
          </p>
        )}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full"
          disabled={loading}
        >
          <span>
            {loading
              ? "Authenticating..."
              : mode === "signin"
                ? "Sign In"
                : "Create Client Account"}
          </span>
          <ArrowRight className="w-4 h-4" />
        </Button>
      </form>

      <div className="flex items-center justify-center gap-2 font-mono text-[9px] uppercase tracking-[0.18em] text-ink-subtle">
        <ShieldCheck className="w-3.5 h-3.5 text-coral" />
        <span>Secured by Supabase Auth &amp; Row Level Security</span>
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <div className="pt-28 pb-24 bg-alabaster min-h-screen">
      <div className="khora-container max-w-md">
        <Suspense fallback={null}>
          <AuthFormInner />
        </Suspense>
      </div>
    </div>
  );
}

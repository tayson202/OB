"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useUIStore } from "@/lib/store/ui";

export function AtelierViewingForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Paris");
  const [preferredDate, setPreferredDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pushToast = useUIStore((s) => s.pushToast);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/atelier-viewings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          email,
          phone: phone || undefined,
          city,
          preferred_date: preferredDate || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Unable to submit viewing request.");
        return;
      }
      setSubmitted(true);
      pushToast({
        title: "Viewing Requested",
        description: `Our ${city} salon concierge will respond within 24 hours.`,
        tone: "accent",
      });
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <div className="bg-sand/60 border border-sand-dark p-6 flex items-start gap-3">
        <CheckCircle2 className="w-5 h-5 text-coral shrink-0 mt-0.5" />
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink">
            Private Request Registered
          </p>
          <p className="text-sm text-ink-muted mt-1">
            Thank you, {fullName}. Our {city} atelier specialist will confirm
            your private appointment at {email}.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          type="text"
          required
          placeholder="Full Name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="h-11 px-4 bg-paper border border-sand-dark text-sm outline-none focus:border-navy"
        />
        <select
          value={city}
          onChange={(e) => setCity(e.target.value)}
          aria-label="Atelier city"
          className="h-11 px-4 bg-paper border border-sand-dark text-sm outline-none focus:border-navy"
        >
          <option value="Paris">Paris — Rue Saint-Honoré</option>
          <option value="Tokyo">Tokyo — Minami-Aoyama</option>
          <option value="New York">New York — SoHo</option>
          <option value="Milan">Milan — Brera</option>
          <option value="London">London — Mayfair</option>
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input
          type="email"
          required
          placeholder="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="h-11 px-4 bg-paper border border-sand-dark text-sm outline-none focus:border-navy sm:col-span-2"
        />
        <input
          type="date"
          value={preferredDate}
          onChange={(e) => setPreferredDate(e.target.value)}
          aria-label="Preferred viewing date"
          className="h-11 px-4 bg-paper border border-sand-dark text-sm outline-none focus:border-navy"
        />
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="tel"
          placeholder="Phone (Optional)"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="h-11 px-4 bg-paper border border-sand-dark text-sm outline-none focus:border-navy flex-1"
        />
        <Button type="submit" variant="primary" size="md" disabled={loading}>
          {loading ? "Submitting..." : "Request Private Viewing"}
        </Button>
      </div>

      {error && (
        <p className="font-mono text-[10px] text-coral tracking-wide">{error}</p>
      )}
    </form>
  );
}

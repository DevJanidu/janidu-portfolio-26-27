"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { profile } from "@/lib/data";
import { Button } from "@/components/ui/button";

const inputClass =
  "w-full rounded-md border border-input bg-white px-3.5 py-2.5 text-[15px] text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring";

export function PrivacyRequestForm() {
  const [requestType, setRequestType] = useState<"deletion" | "access" | "correction" | "objection">("deletion");
  const [email, setEmail] = useState("");
  const [details, setDetails] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const fd = new FormData(e.currentTarget);

    try {
      const res = await fetch("/api/privacy-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestType,
          email: email.trim(),
          details: details.trim(),
          website: fd.get("website") || "",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok) {
        throw new Error(data?.error || `Could not submit request. Please email ${profile.email}.`);
      }
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : `Please email ${profile.email} directly.`);
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-5">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="size-5 text-emerald-600 shrink-0 mt-0.5" />
          <div className="space-y-1 text-sm">
            <p className="font-semibold text-foreground">Request received</p>
            <p className="text-muted-foreground">
              If any matching records are held, we will contact you at <strong>{email}</strong> to
              proportionately verify your identity and confirm the outcome, aiming to complete
              verified requests within 30 days.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-border bg-white p-5">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="pr-type" className="mb-1 block text-xs font-semibold text-foreground">
            Request type
          </label>
          <select
            id="pr-type"
            value={requestType}
            onChange={(e) => setRequestType(e.target.value as typeof requestType)}
            className={inputClass}
          >
            <option value="deletion">Delete my personal data</option>
            <option value="access">Access / copy of my data</option>
            <option value="correction">Correct inaccurate data</option>
            <option value="objection">Object / withdraw permission</option>
          </select>
        </div>
        <div>
          <label htmlFor="pr-email" className="mb-1 block text-xs font-semibold text-foreground">
            Email address used to contact us *
          </label>
          <input
            id="pr-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className={inputClass}
          />
        </div>
      </div>
      <div>
        <label htmlFor="pr-details" className="mb-1 block text-xs font-semibold text-foreground">
          Request details *
        </label>
        <textarea
          id="pr-details"
          rows={3}
          required
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder="Specify whether this relates to a website enquiry, review, or WhatsApp conversation (and phone number if applicable)."
          className={inputClass + " resize-y"}
        />
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={loading}>
        {loading ? "Submitting..." : "Submit privacy request"}
        <Send className="size-4" aria-hidden="true" />
      </Button>
    </form>
  );
}

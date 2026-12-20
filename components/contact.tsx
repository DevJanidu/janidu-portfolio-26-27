"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2, Mail, MessageCircle, Send, X } from "lucide-react";
import { profile } from "@/lib/data";
import { DEFAULT_COUNTRY } from "@/lib/countries";
import { CountryPicker } from "@/components/country-picker";
import { DESIGN_SELECT_EVENT } from "@/components/enquire-design-button";
import { SectionHeading } from "@/components/section-heading";
import { Button } from "@/components/ui/button";
import { useSiteContact } from "@/components/site-contact-context";
import { SmartImage } from "@/components/smart-image";

export interface ContactProjectOption {
  slug: string;
  title: string;
  thumbnailUrl?: string | null;
}

const inputClass =
  "min-h-[48px] w-full rounded-xl border border-input bg-white px-4 py-3 text-[16px] text-foreground placeholder:text-slate-500 transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring";

export function Contact({
  availableProjects = [],
}: {
  availableProjects?: ContactProjectOption[];
}) {
  const { whatsapp, whatsappHref } = useSiteContact();
  const [selectedSlug, setSelectedSlug] = useState<string>("");
  const [selectedTitle, setSelectedTitle] = useState<string>("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [country, setCountry] = useState<string>(DEFAULT_COUNTRY);
  const [message, setMessage] = useState("");

  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    function resolveFromSlug(slug: string, fallbackTitle?: string) {
      const match = availableProjects.find((p) => p.slug === slug);
      setSelectedSlug(slug);
      setSelectedTitle(match?.title || fallbackTitle || slug);
    }

    function syncFromUrl() {
      const params = new URLSearchParams(window.location.search);
      const slug = params.get("design") || params.get("service") || params.get("industry") || "";
      if (!slug) {
        setSelectedSlug("");
        setSelectedTitle("");
        return;
      }
      resolveFromSlug(slug);
    }

    function onDesignSelect(e: Event) {
      const detail = (e as CustomEvent<{ slug?: string; title?: string }>).detail;
      const slug = detail?.slug;
      if (!slug) return;
      setSent(false);
      setError(null);
      resolveFromSlug(slug, detail?.title);
    }

    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);
    window.addEventListener(DESIGN_SELECT_EVENT, onDesignSelect);
    return () => {
      window.removeEventListener("popstate", syncFromUrl);
      window.removeEventListener(DESIGN_SELECT_EVENT, onDesignSelect);
    };
  }, [availableProjects]);

  function clearSelectedDesign() {
    setSelectedSlug("");
    setSelectedTitle("");
    const url = new URL(window.location.href);
    url.searchParams.delete("design");
    url.searchParams.delete("service");
    url.searchParams.delete("industry");
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
  }

  const matchedProject = availableProjects.find((p) => p.slug === selectedSlug) ?? null;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!name.trim() || name.trim().length < 2) {
      setError("Please enter your name.");
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!businessName.trim()) {
      setError("Please enter your business name (or 'New business' if unnamed).");
      return;
    }
    if (!message.trim() || message.trim().length < 10) {
      setError("Please write a short note on what you want built.");
      return;
    }

    setLoading(true);
    const formData = new FormData(e.currentTarget);

    const payload = {
      name: name.trim(),
      email: email.trim(),
      businessName: businessName.trim(),
      country,
      message: message.trim(),
      selectedDesign: selectedSlug || undefined,
      company: formData.get("company"),
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok) {
        throw new Error(
          data?.error ||
            `Could not send your inquiry right now. Please email ${profile.email} directly.`
        );
      }
      setSent(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : `Could not send your inquiry. Please email ${profile.email} directly.`
      );
    } finally {
      setLoading(false);
    }
  }

  const fallbackMailtoHref = `mailto:${profile.email}?subject=${encodeURIComponent(
    businessName ? `Website inquiry: ${businessName}` : "Website project inquiry"
  )}&body=${encodeURIComponent(
    [
      name ? `Name: ${name}` : null,
      businessName ? `Business: ${businessName}` : null,
      selectedTitle ? `Reference: ${selectedTitle}` : null,
      "",
      message,
    ]
      .filter((line): line is string => line !== null)
      .join("\n")
  )}`;

  return (
    <section
      id="contact"
      className="section-pad scroll-mt-16 border-t border-slate-200/70 bg-[#F2F6FC]"
    >
      <div className="container">
        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-12">
          <div>
            <SectionHeading
              label="Start a project"
              title="Tell me about your business"
              description="Share what your business does and what you need built. Reach out directly on WhatsApp, by email, or via this form."
            />

            <div className="mt-6 space-y-3">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl bg-[#15803D] px-6 text-base font-semibold text-white shadow-button transition-all hover:bg-[#166534] active:scale-[0.98] sm:w-auto"
              >
                <MessageCircle className="size-5 shrink-0" aria-hidden="true" />
                <span>Chat on WhatsApp</span>
              </a>

              <div className="pt-2">
                <a
                  href={`mailto:${profile.email}`}
                  className="inline-flex min-h-[44px] items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 text-base font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary"
                >
                  <Mail className="size-4 text-primary" aria-hidden="true" />
                  <span>{profile.email}</span>
                </a>
              </div>

              <p className="type-small prose-width pt-1 text-slate-700">
                WhatsApp:{" "}
                <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="font-semibold text-foreground hover:text-primary">
                  {whatsapp}
                </a>
                {" · "}
                {profile.location} (GMT+5:30). {profile.responseTime} for clients in Sri Lanka, Australia, the US, the UK, and worldwide.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card md:rounded-[20px] md:p-8">
            {sent ? (
              <div role="status" aria-live="polite" className="py-8">
                <CheckCircle2 className="size-9 text-emerald-600" aria-hidden="true" />
                <h3 className="type-h3 mt-4 text-foreground">Inquiry received</h3>
                <p className="type-body prose-width mt-2 text-slate-700">
                  Thanks for reaching out, {name}. I have your project details
                  {selectedTitle ? ` (referencing ${selectedTitle})` : ""} and will reply to{" "}
                  <strong>{email}</strong> within one business day.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  className="mt-6 h-12 rounded-xl"
                  onClick={() => {
                    setSent(false);
                    setMessage("");
                  }}
                >
                  Send another note
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 md:space-y-5" noValidate>
                <input
                  type="text"
                  name="company"
                  tabIndex={-1}
                  autoComplete="off"
                  className="hidden"
                  aria-hidden="true"
                />

                {selectedTitle ? (
                  <div
                    role="region"
                    aria-label="Selected project reference"
                    className="flex items-center justify-between gap-3 rounded-xl border border-primary/25 bg-accent p-3.5"
                  >
                    <div className="flex items-center gap-3">
                      {matchedProject?.thumbnailUrl ? (
                        <div className="relative hidden h-12 w-20 shrink-0 overflow-hidden rounded-lg border border-border sm:block">
                          <SmartImage
                            src={matchedProject.thumbnailUrl}
                            alt={matchedProject.title}
                            sizes="80px"
                            className="object-cover object-top"
                          />
                        </div>
                      ) : null}
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-primary">
                          Selected reference
                        </p>
                        <p className="text-base font-semibold text-foreground">{selectedTitle}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={clearSelectedDesign}
                      aria-label="Remove selected reference"
                      className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-white hover:text-foreground"
                    >
                      <X className="size-4" />
                    </button>
                  </div>
                ) : null}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="inquiry-name" className="mb-1.5 block text-sm font-semibold text-foreground">
                      Name
                    </label>
                    <input
                      id="inquiry-name"
                      name="name"
                      type="text"
                      required
                      inputMode="text"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="inquiry-email" className="mb-1.5 block text-sm font-semibold text-foreground">
                      Email
                    </label>
                    <input
                      id="inquiry-email"
                      name="email"
                      type="email"
                      required
                      inputMode="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@yourbusiness.com"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="inquiry-business" className="mb-1.5 block text-sm font-semibold text-foreground">
                      Business name
                    </label>
                    <input
                      id="inquiry-business"
                      name="businessName"
                      type="text"
                      required
                      inputMode="text"
                      autoComplete="organization"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="Your business name"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="inquiry-country" className="mb-1.5 block text-sm font-semibold text-foreground">
                      Country
                    </label>
                    <CountryPicker id="inquiry-country" name="country" value={country} onChange={setCountry} />
                  </div>
                </div>

                <div>
                  <label htmlFor="inquiry-message" className="mb-1.5 block text-sm font-semibold text-foreground">
                    What do you want built?
                  </label>
                  <textarea
                    id="inquiry-message"
                    name="message"
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your industry, key goals, whether you need a website, business software, or creative assets, and your preferred timeline."
                    className={inputClass + " min-h-[120px] resize-y"}
                  />
                </div>

                {error ? (
                  <div role="alert" className="rounded-xl border border-destructive/30 bg-red-50 p-3.5 text-sm text-destructive">
                    <p>{error}</p>
                    <p className="mt-2 text-xs text-foreground">
                      You can also reach out via{" "}
                      <a href={fallbackMailtoHref} className="font-medium text-primary underline">
                        email ({profile.email})
                      </a>{" "}
                      or{" "}
                      <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="font-medium text-primary underline">
                        WhatsApp ({whatsapp})
                      </a>
                      .
                    </p>
                  </div>
                ) : null}

                <div className="space-y-3">
                  <Button
                    type="submit"
                    size="lg"
                    className="h-12 w-full rounded-xl text-base font-semibold active:scale-[0.98] sm:w-auto"
                    disabled={loading}
                  >
                    {loading ? "Sending inquiry..." : "Send inquiry"}
                    <Send className="size-4" aria-hidden="true" />
                  </Button>
                  <p className="text-xs leading-relaxed text-slate-600">
                    Your details are used only to respond to your enquiry and prepare a written proposal. See our{" "}
                    <Link href="/privacy-policy" className="underline hover:text-foreground">Privacy Policy</Link>,{" "}
                    <Link href="/terms" className="underline hover:text-foreground">Terms</Link>,{" "}
                    <Link href="/refund-policy" className="underline hover:text-foreground">Refund Policy</Link>, and{" "}
                    <Link href="/data-deletion" className="underline hover:text-foreground">Data Deletion</Link>.
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

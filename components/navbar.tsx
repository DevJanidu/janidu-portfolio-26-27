"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, Snowflake, X } from "lucide-react";
import { navLinks, profile } from "@/lib/data";
import { Button } from "@/components/ui/button";

export function Navbar({
  showReviewsNav = false,
  snowfallAvailable = false,
  snowOn = false,
  onToggleSnow,
}: {
  showReviewsNav?: boolean;
  snowfallAvailable?: boolean;
  snowOn?: boolean;
  onToggleSnow?: () => void;
}) {
  const [open, setOpen] = useState(false);

  const visibleLinks = navLinks.filter(
    (link) => !link.requiresPublishedReviews || showReviewsNav
  );

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-white/95 backdrop-blur-md">
      <nav
        aria-label="Primary"
        className="container flex h-14 items-center justify-between md:h-[72px]"
      >
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-2.5 text-base font-bold tracking-tight text-foreground"
        >
          <Image
            src="/logo-ribbon.png"
            alt=""
            width={44}
            height={32}
            className="h-8 w-auto object-contain md:h-9"
            priority
          />
          <span>{profile.publicName}</span>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {visibleLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="inline-flex min-h-[44px] items-center rounded-lg px-3.5 text-[15px] font-medium text-slate-700 transition-colors hover:bg-secondary hover:text-foreground focus-visible:text-foreground"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden md:block">
          <Button asChild size="default" className="min-h-[44px] rounded-xl">
            <Link href="/#contact">Start a project</Link>
          </Button>
        </div>

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex size-11 items-center justify-center rounded-xl border border-border bg-white text-foreground transition-transform active:scale-95 md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </nav>

      {open ? (
        <div
          id="mobile-menu"
          className="fixed inset-x-0 top-14 z-50 flex h-[calc(100dvh-56px)] flex-col justify-between overflow-y-auto border-t border-border bg-white p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {visibleLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="flex min-h-[48px] items-center rounded-xl px-4 text-lg font-semibold text-foreground transition-colors hover:bg-secondary active:scale-[0.99]"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="space-y-3 border-t border-border pt-4">
            {snowfallAvailable && onToggleSnow ? (
              <button
                type="button"
                onClick={onToggleSnow}
                className="flex min-h-[48px] w-full items-center justify-between rounded-xl border border-border bg-background px-4 text-base font-medium text-foreground transition-transform active:scale-[0.99]"
              >
                <span className="inline-flex items-center gap-2">
                  <Snowflake className="size-4 text-primary" aria-hidden="true" />
                  Winter snow effect
                </span>
                <span className="text-sm font-semibold text-primary">
                  {snowOn ? "On" : "Off"}
                </span>
              </button>
            ) : null}

            <Button asChild size="lg" className="h-12 w-full rounded-xl text-base font-semibold">
              <Link href="/#contact" onClick={() => setOpen(false)}>
                Start a project
              </Link>
            </Button>
          </div>
        </div>
      ) : null}
    </header>
  );
}

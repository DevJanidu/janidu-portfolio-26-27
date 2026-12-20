"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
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
  const pathname = usePathname();
  const isHome = pathname === "/";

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
    <header
      className={
        isHome
          ? "sticky top-0 z-50 w-full border-b border-border bg-white/95 backdrop-blur-md md:fixed md:inset-x-0 md:top-4 md:border-b-0 md:bg-transparent md:px-6 md:backdrop-blur-none md:pointer-events-none"
          : "sticky top-0 z-50 w-full border-b border-border bg-white/95 backdrop-blur-md md:top-0 md:border-b-0 md:bg-transparent md:px-6 md:pt-4 md:pb-2 md:backdrop-blur-none md:pointer-events-none"
      }
    >
      <nav
        aria-label="Primary"
        className="container flex h-14 items-center justify-between md:pointer-events-auto md:h-[64px] md:max-w-[1160px] md:rounded-full md:border md:border-slate-200/85 md:bg-white/95 md:pl-5 md:pr-2.5 md:shadow-[0_14px_38px_-12px_rgba(7,21,53,0.28)] md:backdrop-blur-xl md:ring-1 md:ring-white/70"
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

        <ul className="hidden items-center gap-1 rounded-full bg-slate-100/75 px-1.5 py-1 md:flex">
          {visibleLinks.map((link) => {
            const active =
              link.href !== "/" &&
              !link.href.startsWith("/#") &&
              pathname?.startsWith(link.href);
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={
                    active
                      ? "inline-flex min-h-[38px] items-center rounded-full bg-white px-4 text-[14.5px] font-semibold text-foreground shadow-sm"
                      : "inline-flex min-h-[38px] items-center rounded-full px-3.5 text-[14.5px] font-medium text-slate-700 transition-colors hover:bg-white/80 hover:text-foreground focus-visible:text-foreground"
                  }
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="hidden md:block">
          <Button asChild size="default" className="min-h-[44px] rounded-full px-5">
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

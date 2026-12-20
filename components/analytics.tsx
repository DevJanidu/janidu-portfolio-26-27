"use client";

import { useSyncExternalStore } from "react";
import Script from "next/script";

const CONSENT_KEY = "jd_analytics_consent";
const CONSENT_EVENT = "jd-analytics-consent-change";

type ConsentState = "server" | "unknown" | "granted" | "denied";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CONSENT_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CONSENT_EVENT, callback);
  };
}

function getClientSnapshot(): ConsentState {
  try {
    const saved = window.localStorage.getItem(CONSENT_KEY);
    if (saved === "granted" || saved === "denied") return saved;
  } catch {
    // ignore storage errors
  }
  return "unknown";
}

function getServerSnapshot(): ConsentState {
  return "server";
}

export function Analytics() {
  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
  const consent = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);

  if (!gaId) return null;

  function choose(val: "granted" | "denied") {
    try {
      window.localStorage.setItem(CONSENT_KEY, val);
    } catch {
      // ignore storage errors
    }
    window.dispatchEvent(new Event(CONSENT_EVENT));
  }

  return (
    <>
      {consent === "granted" && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag("js", new Date());
              gtag("config", "${gaId}");
            `}
          </Script>
        </>
      )}

      {consent === "unknown" && (
        <div
          role="dialog"
          aria-label="Analytics consent"
          className="fixed inset-x-3 bottom-3 z-50 rounded-2xl border border-slate-200 bg-white/95 p-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] text-slate-700 shadow-elevated backdrop-blur-md sm:bottom-4 sm:left-auto sm:right-4 sm:max-w-sm"
        >
          <p className="text-xs leading-snug text-slate-700">
            <strong className="font-semibold text-foreground">Optional analytics cookies:</strong>{" "}
            We only measure visits if you opt in. Core features work without them.
          </p>
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => choose("granted")}
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-primary px-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover active:scale-[0.98]"
            >
              Accept
            </button>
            <button
              type="button"
              onClick={() => choose("denied")}
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-foreground transition-colors hover:bg-slate-50 active:scale-[0.98]"
            >
              Decline
            </button>
          </div>
        </div>
      )}
    </>
  );
}

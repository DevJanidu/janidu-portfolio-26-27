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

/**
 * Loads GA4 ONLY when BOTH:
 * 1) A real NEXT_PUBLIC_GA_MEASUREMENT_ID is configured, AND
 * 2) The visitor has explicitly opted in (never pre-enabled).
 * When no GA ID is configured, renders nothing at all (zero scripts, zero banners).
 */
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
          className="fixed bottom-4 right-4 z-50 max-w-sm rounded-2xl border border-gray-200 bg-white p-4 shadow-xl text-xs text-gray-700"
        >
          <p className="font-semibold text-gray-900 mb-1">Optional Analytics Cookies</p>
          <p className="leading-relaxed text-gray-600 mb-3">
            JaniduDev Studio uses optional Google Analytics cookies only with your consent to understand page visits. Essential site functionality works without them.
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => choose("granted")}
              className="px-3 py-1.5 rounded-full bg-primary text-white font-semibold hover:bg-primary/90"
            >
              Accept Analytics
            </button>
            <button
              type="button"
              onClick={() => choose("denied")}
              className="px-3 py-1.5 rounded-full border border-gray-300 text-gray-700 font-medium hover:bg-gray-50"
            >
              Decline
            </button>
          </div>
        </div>
      )}
    </>
  );
}

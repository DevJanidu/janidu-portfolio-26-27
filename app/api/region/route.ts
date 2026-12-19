import { NextResponse } from "next/server";
import { normalizeMarketCode } from "@/lib/regional-pricing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * First-party country-level market suggestion using Vercel's verified request header.
 * Never collects precise geolocation and is strictly private, no-store so regions never leak in CDN cache.
 */
export async function GET(request: Request) {
  const rawCountry =
    request.headers.get("x-vercel-ip-country") ||
    request.headers.get("cf-ipcountry") ||
    null;

  const suggestedMarket = normalizeMarketCode(rawCountry);

  return NextResponse.json(
    {
      detectedCountry: rawCountry ? rawCountry.toUpperCase().slice(0, 4) : null,
      suggestedMarket,
    },
    {
      headers: {
        "Cache-Control": "private, no-store, max-age=0",
        Vary: "x-vercel-ip-country",
      },
    }
  );
}

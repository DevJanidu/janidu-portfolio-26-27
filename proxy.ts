import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";
import {
  extractCountryFromHeaders,
  mapCountryToPriceRegion,
  normalizePriceRegionOverride,
  PRICE_REGION_HEADER,
} from "@/lib/pricing/regions";

/**
 * Next.js 16 Proxy:
 * 1. Injects server-detected `x-price-region` (`LK` | `AU` | `US`) from edge geo headers
 *    (`x-vercel-ip-country` -> `cf-ipcountry` -> `cloudfront-viewer-country` -> default `US`).
 *    Supports `?region=LK|AU|US` ONLY in non-production for local testing.
 * 2. Fast cookie-presence redirect for /admin routes (full cryptographic verification runs in requireAdmin/requireAdminApi).
 */
export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  if (pathname.startsWith("/admin")) {
    const sessionCookie = getSessionCookie(request);
    if (!sessionCookie) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  let resolvedRegion = mapCountryToPriceRegion(
    extractCountryFromHeaders(request.headers)
  );

  if (process.env.NODE_ENV !== "production") {
    const devOverride = normalizePriceRegionOverride(searchParams.get("region"));
    if (devOverride) {
      resolvedRegion = devOverride;
    }
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(PRICE_REGION_HEADER, resolvedRegion);

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|woff2|ttf|ico)$).*)",
  ],
};
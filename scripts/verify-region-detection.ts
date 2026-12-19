import assert from "node:assert/strict";
import {
  extractCountryFromHeaders,
  formatPrice,
  getRegionPdfFilename,
  mapCountryToPriceRegion,
  resolvePriceRegionFromRequest,
} from "../lib/pricing/regions";

function mockHeaders(entries: Record<string, string | undefined>): Headers {
  const h = new Headers();
  for (const [k, v] of Object.entries(entries)) {
    if (v !== undefined) h.set(k, v);
  }
  return h;
}

console.log("Running Regional Pricing Detection unit tests...");

// 1. Header extraction priority order: x-vercel-ip-country -> cf-ipcountry -> cloudfront-viewer-country -> none
assert.equal(
  extractCountryFromHeaders(mockHeaders({ "x-vercel-ip-country": "LK", "cf-ipcountry": "AU", "cloudfront-viewer-country": "US" })),
  "LK"
);
assert.equal(
  extractCountryFromHeaders(mockHeaders({ "cf-ipcountry": "AU", "cloudfront-viewer-country": "LK" })),
  "AU"
);
assert.equal(
  extractCountryFromHeaders(mockHeaders({ "cloudfront-viewer-country": "LK" })),
  "LK"
);
assert.equal(extractCountryFromHeaders(mockHeaders({})), null);
console.log("  [PASS] Header priority order verified");

// 2. Country mapping rules: LK -> LK, AU -> AU, US -> US, any other or unknown -> US
assert.equal(mapCountryToPriceRegion("LK"), "LK");
assert.equal(mapCountryToPriceRegion("AU"), "AU");
assert.equal(mapCountryToPriceRegion("US"), "US");
for (const other of ["GB", "FR", "IN", "AE", "CA", "DE", null, undefined, ""]) {
  assert.equal(mapCountryToPriceRegion(other), "US", `Country ${other} must fall back to US`);
}
console.log("  [PASS] Country mapping & USD fallback verified (GB/FR/IN/AE/unknown -> US)");

// 3. Production ignores ?region= override
const origEnv = process.env.NODE_ENV;
try {
  (process.env as Record<string, string>).NODE_ENV = "production";
  assert.equal(
    resolvePriceRegionFromRequest(mockHeaders({ "x-vercel-ip-country": "US" }), "LK"),
    "US",
    "Production must ignore ?region=LK from a US request"
  );
  (process.env as Record<string, string>).NODE_ENV = "development";
  assert.equal(
    resolvePriceRegionFromRequest(mockHeaders({ "x-vercel-ip-country": "US" }), "LK"),
    "LK",
    "Development allows ?region=LK override"
  );
} finally {
  if (origEnv) (process.env as Record<string, string>).NODE_ENV = origEnv;
}
console.log("  [PASS] Dev override vs Production lock verified");

// 4. Shared formatPrice & exact PDF filenames
assert.equal(formatPrice("LK", 24900), "LKR 24,900");
assert.equal(formatPrice("AU", 499), "A$499");
assert.equal(formatPrice("US", 399), "US$399");
assert.equal(getRegionPdfFilename("LK"), "JaniduDev Studio Website Packages - Sri Lanka.pdf");
assert.equal(getRegionPdfFilename("AU"), "JaniduDev Studio Website Packages - Australia.pdf");
assert.equal(getRegionPdfFilename("US"), "JaniduDev Studio Website Packages - United States.pdf");
console.log("  [PASS] Shared formatPrice & region PDF filenames verified");

console.log("All Regional Pricing Detection unit tests PASSED.");
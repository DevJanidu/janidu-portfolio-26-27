const canonicalOrigin = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://www.janidudev.com"
).replace(/\/+$/, "");
const canonicalHost = new URL(canonicalOrigin).host;
const altHost = canonicalHost.startsWith("www.")
  ? canonicalHost.slice(4)
  : `www.${canonicalHost}`;
const isNonProdDeployment =
  Boolean(process.env.VERCEL_ENV) && process.env.VERCEL_ENV !== "production";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ["@react-pdf/renderer"],
  images: {
    // Local /public assets optimize via Next.js AVIF/WebP; explicit localPatterns
    // cover /assets/** and /public images safely without opening wildcard proxies.
    remotePatterns: [],
    formats: ["image/avif", "image/webp"],
  },
  async redirects() {
    return [
      // Single-hop collapse of alternate host (e.g. apex <-> www) onto canonical origin
      {
        source: "/:path*",
        has: [{ type: "host", value: altHost }],
        destination: `${canonicalOrigin}/:path*`,
        permanent: true,
      },
      // Plain HTTP upgrade directly onto canonical origin
      {
        source: "/:path*",
        has: [{ type: "header", key: "x-forwarded-proto", value: "http" }],
        destination: `${canonicalOrigin}/:path*`,
        permanent: true,
      },
    ];
  },
  async headers() {
    const baseHeaders = [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          ...(isNonProdDeployment
            ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]
            : []),
        ],
      },
      // Ensure private routes, APIs, auth flows, and unlinked orphan PDF are never indexed
      ...["/admin/:path*", "/login", "/forgot-password", "/api/:path*", "/resume.pdf", "/assets/pricing/:path*"].map(
        (source) => ({
          source,
          headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
        })
      ),
    ];

    return baseHeaders;
  },
};

export default nextConfig;

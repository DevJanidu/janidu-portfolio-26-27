# Technical SEO Implementation Specification

## 1. Centralized Metadata & Canonical Architecture
- **`lib/data.ts`**: `siteUrl` reads `NEXT_PUBLIC_SITE_URL` (default `https://www.janidudev.com`).
- **`lib/seo/metadata.ts`**: Exports `buildPageMetadata()` and `canonicalUrl()` generating self-referencing `alternates.canonical`, `openGraph`, `twitter`, and explicit `robots` directives.
- **`app/layout.tsx`**: Uses `generateMetadata()` wired to `site_settings.default_seo_title` / `default_seo_description` and removes the root `alternates.canonical: "/"` so auth and 404 routes never inherit the homepage canonical.

## 2. Structured Data Graph (`lib/seo/schema.ts`)
- **Connected `@id` Entities:**
  - `${siteUrl}/#founder` (`Person`: Janidu Dhakshitha Yapa, BEng (Hons) Software Engineering — London Metropolitan University, Kandy, verified LinkedIn + DB `otherSocialsJson`)
  - `${siteUrl}/#organization` (`["Organization", "ProfessionalService"]`: JaniduDev Studio, Kandy PostalAddress, dynamic `telephone` & `email`, `areaServed`, `founder` link)
  - `${siteUrl}/#website` (`WebSite` linked to `#organization`)
- **Page-Level Schemas:** `WebPage`, `AboutPage`, `ContactPage`, `CollectionPage`, `Service`, `CreativeWork`, `Article`, `BreadcrumbList`, and `FAQPage` (strictly matched to visible Q&A).

## 3. Crawlers, Headers, Sitemap & IndexNow
- **`app/robots.ts`**: Explicitly allows `Googlebot`, `Bingbot`, `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Applebot` on `/`, disallows private routes (`/api/`, `/admin`, `/login`, `/forgot-password`, `/resume.pdf`), and disallows bulk AI training bots (`GPTBot`, `Google-Extended`, `CCBot`, `Bytespider`, `anthropic-ai`).
- **`next.config.mjs`**: Emits `X-Robots-Tag: noindex, nofollow` on `/admin/:path*`, `/login`, `/forgot-password`, `/api/:path*`, `/resume.pdf`, and all routes when `VERCEL_ENV !== 'production'`. Collapses alternate host and HTTP traffic in single-hop rules.
- **`app/sitemap.ts`**: Configured as `force-dynamic` with real DB `updatedAt` timestamps and authentic static policy/content dates. Includes `/`, `/about`, `/services`, `/services/[slug]`, `/industries/[slug]`, `/web-development-kandy`, `/web-development-sri-lanka`, `/pricing`, `/insights`, `/insights/[slug]`, `/contact`, `/categories/[slug]`, `/projects/[slug]`, `/salon-details`, `/salon-concepts`, `/reviews`, and legal policies.
- **`app/llms.txt/route.ts`**: Serves live Markdown overview of verified entities, services, insights, and published DB categories/projects.
- **`lib/seo/indexnow.ts`**: Optional non-blocking IndexNow ping triggered in `lib/cms/revalidate.ts` when `INDEXNOW_KEY` is configured.
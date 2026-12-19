# Master SEO, AEO, GEO & Local Search Audit — JaniduDev Studio

> **Audit Date:** 2026-12-20 (+05:30) · **Target Brand:** JaniduDev Studio (`Janidu Dhakshitha Yapa`, Kandy, Sri Lanka)

## 1. Baseline Findings Summary (Pre-Implementation)

| Priority | Issue | Evidence Observed | Resolution Status |
| :-: | :--- | :--- | :--- |
| **P0** | Production vs Local Code Drift | Live `janidudev.com` served old Dec 8 build (`404` on `/services`, `/industries/*`, `/refund-policy`; `307` on `/pricing`; duplicate `200` on `/privacy`) | Resolved locally; ready to deploy to Vercel Production |
| **P0** | Domain Canonical & 2-Hop HTTP Chain | `http://janidudev.com/` → `308` → `https://janidudev.com/` → `308` → `https://www.janidudev.com/`; prompt referenced apex `https://janidudev.com` | Env-configurable `siteUrl` (`NEXT_PUBLIC_SITE_URL`) + single-hop redirect in `next.config.mjs`; owner decision documented |
| **P0** | `/forgot-password` Indexable & Canonical Leakage | Live `/forgot-password` had `robots: index, follow` and inherited `canonical: https://www.janidudev.com`; `/login` also inherited `/` canonical | Added `app/forgot-password/layout.tsx` (`noindex, nofollow`), removed root global canonical, added `X-Robots-Tag: noindex, nofollow` headers |
| **P0** | Preview Deployment Indexation Risk | No `X-Robots-Tag` protection for non-prod `VERCEL_ENV` deployments | Added conditional `X-Robots-Tag: noindex, nofollow` when `VERCEL_ENV !== 'production'` |
| **P1** | Missing Kandy & Sri Lanka Commercial Pages | Zero routes targeting `web developer in Kandy` or `freelance web developer Sri Lanka` | Built `/web-development-kandy`, `/web-development-sri-lanka`, `/about`, `/contact`, and refined homepage H1 & intro |
| **P1** | Disconnected Entity Graph | `WebSite` & `ProfessionalService` JSON-LD lacked `@id` links, `Organization` linkage, and `Service`/`Article`/`FAQPage` coverage | Implemented `lib/seo/schema.ts` + `lib/seo/metadata.ts` linking `#website` ↔ `#organization` ↔ `#founder` |
| **P1** | Collapsed FAQ Answers Hidden from SSR HTML | `components/faq-section.tsx` unmounted 8 of 9 answers until clicked | Replaced with native `<details>`/`<summary>` keeping 100% of Q&A in SSR HTML + `FAQPage` JSON-LD |
| **P1** | Mobile Lab LCP > 2.5s (`2,673 ms`) | Raw `<img>` tags served `1.6 MB` (`law-1.png`) and `439 KB` (`02-lucia-atelier.png`); `2.1 MB` waste | Added `<SmartImage>` using `next/image` AVIF/WebP + responsive `sizes`; throttled mobile LCP dropped to `1,886 ms` |
| **P1** | Dynamic Sitemap Used Artificial `new Date()` | `app/sitemap.ts` returned `now` for static pages and was statically prerendered | Switched to `force-dynamic` with real DB `updatedAt` and authentic static timestamps |
| **P2** | Desktop Accessibility `97/100` | `LiveProjectShowcase` initial `opacity: 0.55` failed `color-contrast`; project cards failed `label-content-name-mismatch` | Fixed opacity & card badge DOM structure; Lighthouse Accessibility reached **100/100** (Mobile & Desktop) |
| **P2** | Orphan `/resume.pdf` Public (`200 OK`) | Unlinked `104.9 KB` PDF served publicly | Added `X-Robots-Tag: noindex, nofollow`; flagged for owner review/removal |
| **P2** | Missing `/insights` Editorial Authority & `/llms.txt` | 0 educational articles for high-intent LK queries; `/llms.txt` returned `404` | Launched `/insights` with 4 original guides + dynamic `/llms.txt` + search vs AI-training `robots.ts` |

## 2. Unverified / External Unknowns
- Google Search Console indexation, impressions, clicks, and Core Web Vitals field data (CrUX returned `n/a` due to low field volume).
- Bing Webmaster Tools coverage and Bing Places / Google Business Profile verification status.
- Native ChatGPT Search, Perplexity, and Microsoft Copilot UI tests (covered in `SEARCH-MONITORING-AND-VALIDATION.md`).
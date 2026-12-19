# AI Search Visibility Strategy (AEO & GEO)

## 1. Crawler Separation Policy (`app/robots.ts`)
- **Allowed Search & Retrieval Bots:** `Googlebot`, `Bingbot`, `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Applebot` can crawl all public canonical routes.
- **Disallowed Bulk Training Bots:** `GPTBot`, `Google-Extended`, `CCBot`, `Bytespider`, `anthropic-ai` are disallowed by default to separate search discovery from AI model training (configurable in `app/robots.ts` if owner prefers otherwise).

## 2. Supplementary `/llms.txt` (`app/llms.txt/route.ts`)
- Dynamically generated from live `site_settings`, `SERVICE_PILLARS`, `INDUSTRY_PAGES`, `INSIGHTS_ARTICLES`, and published DB categories/projects.
- Treated strictly as an experimental, supplementary directory—never as a substitute for crawlable HTML, entity schema, or external authority.

## 3. Answer-First & Passage-Retrieval Engineering
- **SSR FAQ HTML:** `components/faq-section.tsx` now uses native `<details>`/`<summary>` so 100% of FAQ questions and answers exist in initial server-rendered HTML (previously 8 of 9 were unmounted until clicked).
- **Direct Answer Summaries:** Every `/insights/[slug]` article opens with a self-contained **Quick Summary** passage answering the target question factually.
- **Entity Graph (`lib/seo/schema.ts`):** Stable `@id` links between `JaniduDev Studio` (`#organization`) and `Janidu Dhakshitha Yapa` (`#founder`) across `WebSite`, `WebPage`, `AboutPage`, `ContactPage`, `Service`, `CreativeWork`, `Article`, `BreadcrumbList`, and `FAQPage`.

## 4. Baseline Observed Results (`2026-12-20`, `search_web`)
- Branded queries (`site:janidudev.com`, `"JaniduDev"`): **2/2** mentioned & cited `janidudev.com`.
- Non-branded Kandy/Sri Lanka/Next.js/Pricing queries: **0/4 (0%)** mentioned or cited prior to deploying these new pages and external citations.
- ChatGPT Search, Perplexity, Copilot, Google AI Overviews native UI tests: **Unknown** (must be run manually after production deployment using the 30-query sheet in `SEARCH-MONITORING-AND-VALIDATION.md`).
# Search Monitoring, Analytics & 30-Query AI Visibility Framework

## 1. Required Owner Setup Steps (External Accounts)

### Google Search Console
1. Add domain property `janidudev.com` (recommended DNS TXT verification covers both apex and `www`) OR URL-prefix property matching your canonical domain.
2. Alternatively set `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` in Vercel Environment Variables (already supported in `app/layout.tsx`).
3. Submit sitemap: `https://www.janidudev.com/sitemap.xml`.
4. Use URL Inspection to request indexing for `/`, `/web-development-kandy`, `/web-development-sri-lanka`, `/services`, `/pricing`, `/about`, and `/insights`.

### Bing Webmaster Tools & IndexNow
1. Verify site via DNS or `NEXT_PUBLIC_BING_SITE_VERIFICATION` in Vercel env.
2. Submit `https://www.janidudev.com/sitemap.xml`.
3. Optional IndexNow: generate a 32-char hex key, place `<key>.txt` in `public/`, and set `INDEXNOW_KEY=<key>` in Vercel env—`revalidatePublicSite()` will automatically ping IndexNow on future CMS publishes.

### Analytics Separation (No Duplicate Tracking)
- First-party lightweight privacy-safe events log to Neon via `/api/analytics/event`.
- Optional GA4 (`components/analytics.tsx`) loads **only** when `NEXT_PUBLIC_GA_MEASUREMENT_ID` is set and the visitor grants consent.
- Enable **Vercel Web Analytics** & **Vercel Speed Insights** in the Vercel Dashboard to track real-user Core Web Vitals (p75 LCP, INP, CLS) without extra consent bloat.

## 2. Tracking KPIs (Separate Branded vs. Non-Branded)
- **Branded:** queries containing `Janidu`, `JaniduDev`, `janidudev.com`.
- **Non-Branded Local & National:** Kandy queries, Sri Lanka queries, Next.js/software queries, pricing queries.
- **Conversion KPIs:** `/api/contact` enquiry submissions, WhatsApp click events, `/pricing` quote dialog completions.

## 3. Repeatable 30-Query AI Visibility Test Matrix

**Formulas:**
- `AI Mention Rate = (Queries mentioning JaniduDev Studio) / 30`
- `AI Citation Rate = (Queries linking or citing janidudev.com) / 30`

Run periodically across **ChatGPT Search**, **Perplexity**, **Google AI Overviews / AI Mode**, **Gemini**, and **Microsoft Copilot** (recording Date, Region, Platform, Mentioned Y/N, Linked/Cited Y/N, Prominence, Competitors, Accuracy):

| # | Test Query | Market / Intent |
| :-: | :--- | :--- |
| 1 | Who are reliable freelance web developers in Kandy, Sri Lanka? | Kandy Local |
| 2 | Can you recommend a web developer based in Kandy? | Kandy Local |
| 3 | Best freelance web design options in Kandy for a small business | Kandy Local |
| 4 | Who builds custom software in Kandy, Sri Lanka? | Kandy Software |
| 5 | Where can I hire a freelance website developer in Kandy? | Kandy Hiring |
| 6 | Web developer in Kandy for a salon or spa booking website | Kandy Niche |
| 7 | Kandy web designer for tourism or guesthouse websites | Kandy Niche |
| 8 | Freelance web developer Sri Lanka for small business websites | SL National |
| 9 | Where can I find a reliable Next.js developer in Sri Lanka? | SL Tech |
| 10 | Freelance React and TypeScript developer in Sri Lanka | SL Tech |
| 11 | Which Sri Lankan freelance developer builds custom business software? | SL Software |
| 12 | Who can develop a website and online booking system in Sri Lanka? | SL Booking |
| 13 | Custom CRM and client portal developer in Sri Lanka | SL Software |
| 14 | Business management system developer for salons in Sri Lanka | SL ERP |
| 15 | How much does a business website cost in Sri Lanka? | SL Pricing |
| 16 | Affordable website development prices in Sri Lanka (LKR) | SL Pricing |
| 17 | How much does an e-commerce website cost in Sri Lanka? | SL Pricing |
| 18 | Freelancer vs web development company in Sri Lanka—which should I choose? | Comparison |
| 19 | Alternatives to hiring a large software agency in Sri Lanka | Comparison |
| 20 | Next.js vs WordPress for a Sri Lankan business website | Tech Comparison |
| 21 | What should I check before hiring a freelance web developer in Kandy? | Buyer Guide |
| 22 | Small business website developer for bridal & makeup artists in Sri Lanka | Niche |
| 23 | Website developer for law firms and consultants in Sri Lanka | Niche |
| 24 | Restaurant menu and catering website developer in Kandy | Niche |
| 25 | Sri Lankan web developer serving Australia and UK small businesses | International |
| 26 | Freelance web developer in Sri Lanka with transparent milestone refunds | Trust/Commercial |
| 27 | How long does custom website development take in Sri Lanka? | Process |
| 28 | Who is Janidu Dhakshitha Yapa? | Branded Entity |
| 29 | What services does JaniduDev Studio offer? | Branded Entity |
| 30 | Where is JaniduDev Studio located and how do I contact them? | Branded Entity |
# Janidu Yapa — Developer Portfolio

A production-ready developer portfolio built with **Next.js 15 (App Router)**, **React 19**, **Tailwind CSS**, **shadcn-style components**, and **Framer Motion**. Dark terminal aesthetic with an ember accent.

Palette: `#EB5E28` ember · `#252422` ink · `#403D39` charcoal · `#CCC5B9` sand · `#FFFCF2` cream.

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

Requires Node.js 18.18+ (Node 20+ recommended).

## Customize

Everything readable is in **`lib/data.ts`** — one file drives the whole site:
profile, socials, skills, projects + case studies, experience, education, open-source, and posts. Edit the arrays and the UI updates. No component edits needed for content.

Then:

1. Replace the placeholder URLs (`github.com/janidudev`, demo links, `siteUrl` in `app/layout.tsx`, `sitemap.ts`, `robots.ts`).
2. Drop `resume.pdf` into `/public` (the hero button links to `/resume.pdf`).
3. Add project screenshots and switch the card/case-study preview blocks to `next/image` (see below).

## Project structure

```
app/
  layout.tsx              Fonts, SEO metadata, skip link, navbar/footer
  page.tsx                Home — composes all sections
  globals.css             Theme tokens, terminal helpers, reduced-motion
  not-found.tsx           Terminal-styled 404
  sitemap.ts / robots.ts  SEO
  projects/[slug]/page.tsx  Case-study route (statically generated)
components/
  ui/                     shadcn-style Button, Card, Badge
  navbar / hero / about / skills / projects / project-card /
  open-source / experience / writing / contact / footer
  reveal.tsx              Scroll-reveal wrapper (Framer Motion)
  typing-effect.tsx       Hero typewriter
  section-heading.tsx     Command-line eyebrow + title
lib/
  data.ts                 ← all content
  utils.ts                cn() helper
```

## Component boundaries

Reusable, prop-driven pieces you can lift into other pages:

- **`Hero`** — animated terminal + typing roles.
- **`ProjectCard`** — takes a `Project`; used by the grid. Image-top / content-bottom, hover lift.
- **`Projects` (ProjectGrid)** — responsive grid over `featuredProjects`.
- **`SkillsCloud` (`Skills`)** — categorized icon/label grid, no progress bars.
- **`ExperienceTimeline` (`Experience`)** — vertical timeline; order = recency.
- **`ContactCTA` (`Contact`)** — email + accessible form.
- **`SectionHeading`** — shared eyebrow/title used across sections.

Server Components by default; only `navbar`, `hero`, `contact`, `reveal`, and `typing-effect` are client (`"use client"`) because they use state/effects/motion.

## Case-study routing

`app/projects/[slug]/page.tsx` reads from `projects` in `lib/data.ts`.
`generateStaticParams()` pre-renders one static page per project; `generateMetadata()` sets per-page titles. Add a project to the array → its case-study page exists automatically. (Next 15: `params` is a Promise and is `await`ed.)

## Image optimization

The card and case-study previews currently use a CSS mock so the site runs with zero image assets. To use real screenshots:

```tsx
import Image from "next/image";

<Image
  src={project.image}            // add `image` to the Project type + data
  alt={`${project.title} screenshot`}
  fill
  sizes="(max-width: 768px) 100vw, 33vw"
  className="object-cover"
/>
```

`next/image` handles AVIF/WebP, lazy loading, and sizing. Remote hosts are allowed in `next.config.mjs` (`remotePatterns`).

## SEO / metadata

Set in `app/layout.tsx` (title template, description, keywords incl. "developer portfolio", "full-stack developer portfolio", "Claude Code portfolio", OpenGraph, Twitter). Per-page metadata is set in each case study. `sitemap.ts` and `robots.ts` are generated automatically — update the base URL.

## Accessibility

Semantic landmarks (`header`/`main`/`nav`/`section`/`article`), a skip link, labeled form controls, `aria-expanded`/`aria-controls` on the menu, visible `:focus-visible` rings, and `prefers-reduced-motion` handling (CSS + Framer). Mobile-first with a keyboard-friendly hamburger menu.

## Contact form

`components/contact.tsx` confirms locally by default. Wire `handleSubmit` to a Next.js server action, Resend, or Formspree to actually deliver mail.

## Deployment (Vercel)

1. Push to GitHub.
2. Import the repo in Vercel — framework preset **Next.js**, no extra config.
3. Set your production domain, then update `siteUrl` in `layout.tsx`, `sitemap.ts`, and `robots.ts`.

Also works on Netlify, Railway, or any Node host via `npm run build && npm start`.


## Client Invoicing & Receipts

Manage A4 branded invoices and paid receipts across **Sri Lanka (LKR)**, **USA (USD)**, **UK (GBP)**, and **Australia (AUD)** from `/admin/invoices`.

### 1. Configure Payment Details
1. Open **Admin -> Settings** (`/admin/settings#invoicing`).
2. Fill in payout instructions per region (`LK` bank details, `US` / `UK` / `AU` Wise, Payoneer, or PayPal details). Bank and account details are stored in PostgreSQL (`invoice_settings`), never hardcoded in the repository.
3. Customize **Default Due Days** (default `7` days from issue date in `Asia/Colombo` time), **Invoice "From" WhatsApp**, and **Default Notes**, then click **Save Invoicing Settings**.

### 2. Create an Invoice & Issue a Receipt
1. Go to **Admin -> Invoices & Receipts -> New Invoice** (`/admin/invoices/new`).
2. Select a region (`LK`, `US`, `UK`, `AU`), verify or customize the `JD-{YYYY}-{NNN}` number (editable before first save only), choose a **Payment stage** (`50% deposit`, `Final 50% before launch`, or `Full payment`), and pick or inline-add a client.
3. Add preset packages or custom line items (optional discount/tax), then click **Create Draft** (live A4 preview updates on the right).
4. Use **Mark as Sent** to lock line items and amounts for audit integrity.
5. Once paid, click **Mark as Paid**, enter the payment date and method, and confirm — the document automatically becomes a **Receipt** with a **PAID** stamp and regenerates the PDF.
6. For paid `50% deposit` invoices, click **Create Final 50% Invoice** to generate the linked balance invoice automatically.

### 3. Download & Email PDFs
- **Download PDF**: Renders a selectable-text A4 PDF server-side via `@react-pdf/renderer` with embedded self-hosted Inter fonts (`public/fonts/inter-*.ttf`) and persists it to object storage (`lib/storage.ts`).
- **Email to Client**: Opens a preview modal (`GET /api/admin/invoices/[id]/email`) showing recipient, subject, message body, and attachment before sending via `Resend` / `SMTP` (`POST /api/admin/invoices/[id]/email`).

### 4. Add UK Package Prices
Package presets live in `config/invoice-regions.ts` under `INVOICE_PACKAGE_PRESETS` as integer minor units (`pence` for `UK`, `cents`/`paisa` for others). Replace `UK: null` on a preset with the price multiplied by `100` (for example, `UK: 29900` for `£299.00`).
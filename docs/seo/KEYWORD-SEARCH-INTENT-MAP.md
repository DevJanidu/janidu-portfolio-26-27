# Keyword & Search Intent Architecture — JaniduDev Studio

> **Policy Note:** Search volume, competition, and keyword difficulty numbers are **not** fabricated here. Each intent cluster maps to one primary canonical page to prevent keyword cannibalization.

## 1. Search Intent Rules
- Assign **one primary canonical page per search intent cluster** (no duplicate city doorway pages).
- Broad job-board/directory phrases (*"best freelancers"*, *"best software engineers"*) are handled as evaluation/comparison intent (`/insights/...`), not primary commercial service pages.
- Covers English, Singlish, and Sinhala query variations relevant to Sri Lankan businesses.

## 2. Primary Market — Kandy & Central Province

| Search Intent Cluster | Representative Queries (EN / Singlish / Sinhala) | Primary URL | Supporting URLs |
| :--- | :--- | :--- | :--- |
| **Kandy Freelance Web Developer** | `web developer in Kandy`, `freelance web developer in Kandy`, `hire a web developer in Kandy`, `Kandy web developer kenek` | `/web-development-kandy` | `/`, `/about` |
| **Kandy Web Design & Business Sites** | `website development in Kandy`, `web design in Kandy`, `website designer in Kandy`, `business website development in Kandy` | `/web-development-kandy` | `/services/website-development` |
| **Kandy Custom Software & Full-Stack** | `software developer in Kandy`, `freelance software developer in Kandy`, `custom software development in Kandy`, `full-stack developer in Kandy` | `/web-development-kandy` | `/services/business-software` |
| **Kandy E-Commerce** | `e-commerce website development in Kandy` | `/industries/e-commerce` | `/web-development-kandy` |
| **Kandy Buyer Evaluation** | `best freelance web developers in Kandy`, `how to choose a web developer in Kandy` | `/insights/how-to-choose-freelance-web-developer-kandy` | `/about`, `/reviews` |

## 3. Secondary Market — Sri Lanka Nationwide

| Search Intent Cluster | Representative Queries | Primary URL | Supporting URLs |
| :--- | :--- | :--- | :--- |
| **Sri Lanka Freelance Web & Software** | `freelance web developer Sri Lanka`, `website development Sri Lanka`, `freelance website designer Sri Lanka`, `freelance software development Sri Lanka` | `/web-development-sri-lanka` | `/`, `/services` |
| **Next.js / React / Full-Stack** | `Next.js developer Sri Lanka`, `React developer Sri Lanka`, `full-stack developer Sri Lanka` | `/web-development-sri-lanka` | `/about`, `/insights/nextjs-vs-wordpress-sri-lanka-businesses` |
| **Booking & Business Management Systems** | `custom booking system developer`, `business management system development Sri Lanka`, `CRM solutions`, `salon management software` | `/services/business-software` | `/salon-details`, `/web-development-sri-lanka` |
| **Sri Lanka Website Packages** | `website development prices in Sri Lanka`, `affordable website development in Sri Lanka` | `/pricing` | `/insights/website-development-cost-sri-lanka` |
| **Cost Research (Informational)** | `how much does a website cost in Sri Lanka?`, `website hadanna kiyak yanawada`, `වෙබ් අඩවියක් හදන්න කීයක් යනවද` | `/insights/website-development-cost-sri-lanka` | `/pricing` |

## 4. Commercial & Industry Intent

| Intent Cluster | Representative Queries | Primary URL |
| :--- | :--- | :--- |
| **Salons, Spas & Bridal** | `salon website design Sri Lanka`, `bridal makeup artist website`, `salon booking system` | `/industries/salon-spa-beauty`, `/industries/bridal-makeup`, `/salon-details` |
| **Tourism, Restaurants & Firms** | `tour guide website Sri Lanka`, `restaurant website Sri Lanka`, `law firm website Sri Lanka` | `/industries/tourism-tour-guides`, `/industries/restaurants-catering`, `/industries/professional-services` |
| **Freelancer vs Agency** | `freelancer vs web development company in Sri Lanka`, `alternatives to hiring a large software company in Sri Lanka` | `/insights/freelancer-vs-web-development-company-sri-lanka` |
| **Next.js vs WordPress** | `Next.js vs WordPress for business websites` | `/insights/nextjs-vs-wordpress-sri-lanka-businesses` |
| **Creative Assets** | `promotional video ads Sri Lanka`, `motion graphics posters` | `/services/creative-services` |
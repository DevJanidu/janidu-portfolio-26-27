import fs from "fs";
import path from "path";
import React from "react";
import {
  Defs,
  Document,
  Font,
  Image as PdfImage,
  LinearGradient,
  Page,
  Rect,
  Stop,
  Svg,
  Text,
  View,
  renderToBuffer,
} from "@react-pdf/renderer";
import {
  computeDiscountDetails,
  formatBrokerSymbolPrice,
  isMarketStartingPrice,
  resolvePackageDefinitions,
  SUPPORTED_MARKETS,
  type MarketCode,
  type PackageDefinition,
  type RegionalPricingConfig,
} from "@/lib/regional-pricing";
import { brochureStyles as s } from "@/lib/pricing/pdf-styles";

export interface WebsitePackagesPdfInput {
  market: MarketCode;
  pricing: RegionalPricingConfig;
  siteName: string;
  publicEmail: string;
  publicWhatsapp: string;
  locationText: string;
}

let fontsRegistered = false;
function loadFontDataUri(filename: string): string {
  const fullPath = path.join(process.cwd(), "public", "fonts", filename);
  return `data:font/ttf;base64,${fs.readFileSync(fullPath).toString("base64")}`;
}

let cachedLogo: Buffer | null = null;
function getLogoBuffer(): Buffer | null {
  if (cachedLogo) return cachedLogo;
  const p = path.join(process.cwd(), "public", "logo-ribbon.png");
  if (!fs.existsSync(p)) return null;
  cachedLogo = fs.readFileSync(p);
  return cachedLogo;
}

function ensureFonts() {
  if (fontsRegistered) return;
  Font.register({
    family: "Inter",
    fonts: [
      { src: loadFontDataUri("inter-400.ttf"), fontWeight: 400 },
      { src: loadFontDataUri("inter-500.ttf"), fontWeight: 500 },
      { src: loadFontDataUri("inter-600.ttf"), fontWeight: 600 },
      { src: loadFontDataUri("inter-700.ttf"), fontWeight: 700 },
    ],
  });
  Font.registerHyphenationCallback((w) => [w]);
  fontsRegistered = true;
}

function GradBackdrop({ id, width = 540, height = 160 }: { id: string; width?: number; height?: number }) {
  return (
    <Svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, width: "100%", height: "100%" }}
    >
      <Defs>
        <LinearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#071230" />
          <Stop offset="40%" stopColor="#0F2A6B" />
          <Stop offset="72%" stopColor="#1E4FCB" />
          <Stop offset="92%" stopColor="#4FA3D9" />
          <Stop offset="100%" stopColor="#A8E3E3" />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width={String(width)} height={String(height)} fill={`url(#${id})`} />
    </Svg>
  );
}

function TopBar({ rightLabel, logoBuffer }: { rightLabel: string; logoBuffer: Buffer | null }) {
  return (
    <View style={s.topBar}>
      <View style={s.brandRow}>
        {logoBuffer ? <PdfImage src={{ data: logoBuffer, format: "png" }} style={s.logo} /> : null}
        <View>
          <Text style={s.brandName}>Web by Janidu</Text>
          <Text style={s.brandTag}>INDEPENDENT WEB DESIGNER &amp; DEVELOPER</Text>
        </View>
      </View>
      <Text style={s.pageTopRight}>{rightLabel}</Text>
    </View>
  );
}

function PageFooter({
  leftText,
  pageNum,
}: {
  leftText: string;
  pageNum: string;
}) {
  return (
    <View style={s.footer} fixed>
      <Text style={s.footerText}>{leftText}</Text>
      <Text style={s.footerText}>{pageNum}</Text>
    </View>
  );
}

function splitFeature(line: string): [string, string] {
  for (const sep of ["—", ":"]) {
    const idx = line.indexOf(sep);
    if (idx > 0) {
      return [line.slice(0, idx).trim(), line.slice(idx + 1).trim()];
    }
  }
  return [line, ""];
}

function renderMatrixCellText(val: string) {
  if (val === "Yes" || val === "✓") {
    return <Text style={s.cellCheck}>✓</Text>;
  }
  if (val === "—" || val === "-") {
    return <Text style={s.cellMuted}>No</Text>;
  }
  return <Text style={s.cellText}>{val}</Text>;
}

function PackageDetailCard({
  pkg,
  priceDisplay,
  isFrom,
  useGradientHeader,
  upgradeNote,
  showBusinessVsPremium,
  businessCompareLabel,
  premiumCompareLabel,
  deltaBadge,
  showSeoHighlight,
  discountBadge,
  wasPriceDisplay,
}: {
  pkg: PackageDefinition;
  priceDisplay: string;
  isFrom: boolean;
  useGradientHeader?: boolean;
  upgradeNote?: string | null;
  showBusinessVsPremium?: boolean;
  businessCompareLabel?: string;
  premiumCompareLabel?: string;
  deltaBadge?: string | null;
  showSeoHighlight?: boolean;
  discountBadge?: string | null;
  wasPriceDisplay?: string | null;
}) {
  const headerContent = (
    <>
      <View style={{ flex: 1 }}>
        <Text style={s.pkgCode}>{pkg.code}</Text>
        <Text style={s.pkgTitleWhite}>{pkg.name}</Text>
        <Text style={s.pkgBestForWhite}>Best for: {pkg.bestFor}</Text>
      </View>
      <View style={s.pkgPriceRight}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "flex-end", gap: 4 }}>
          {discountBadge ? (
            <View style={{ backgroundColor: "#DC2626", borderRadius: 99, paddingHorizontal: 6, paddingVertical: 1.5, marginBottom: 2 }}>
              <Text style={{ fontSize: 6, fontWeight: 700, color: "#FFFFFF" }}>{discountBadge}</Text>
            </View>
          ) : null}
          {pkg.badge ? (
            <View style={s.bestPill}>
              <Text style={s.bestPillText}>{pkg.badge}</Text>
            </View>
          ) : null}
        </View>
        {wasPriceDisplay ? (
          <Text style={{ fontSize: 7.5, color: "#FCA5A5", textDecoration: "line-through" }}>
            Was {wasPriceDisplay}
          </Text>
        ) : null}
        <Text style={s.pkgPriceMain}>{isFrom ? `From ${priceDisplay}` : priceDisplay}</Text>
        <Text style={s.pkgPriceSub}>
          {pkg.alwaysCustomQuote
            ? "SCOPE AGREED FIRST"
            : priceDisplay === "Custom quote"
            ? "WRITTEN QUOTE"
            : isFrom
            ? "STARTING PRICE"
            : "ONE-TIME FEE"}
        </Text>
      </View>
    </>
  );

  return (
    <View style={discountBadge ? [s.pkgCard, { borderLeftWidth: 4, borderLeftColor: "#DC2626" }] : s.pkgCard} wrap={false}>
      {useGradientHeader ? (
        <View style={s.pkgHeadGrad}>
          <GradBackdrop id={`pkgGrad_${pkg.key}`} width={540} height={80} />
          {headerContent}
        </View>
      ) : (
        <View style={s.pkgHeadNavy}>{headerContent}</View>
      )}

      <View style={s.pkgBody}>
        {showBusinessVsPremium ? (
          <View style={s.compareMiniRow}>
            <View style={s.compareMiniBox}>
              <Text style={{ fontSize: 6.8, fontWeight: 700, color: "#475569" }}>BUSINESS</Text>
              <Text style={{ fontSize: 10.5, fontWeight: 700, color: "#0B1733", marginTop: 1 }}>
                {businessCompareLabel}
              </Text>
              <Text style={{ fontSize: 7.2, color: "#475569", marginTop: 1 }}>
                20 pages · no emails · no editing
              </Text>
            </View>
            {deltaBadge ? (
              <Text style={{ fontSize: 8.5, fontWeight: 700, color: "#1D4ED8" }}>{deltaBadge}</Text>
            ) : null}
            <View style={s.compareMiniBoxBest}>
              <Text style={{ fontSize: 6.8, fontWeight: 700, color: "#1D4ED8" }}>PREMIUM</Text>
              <Text style={{ fontSize: 10.5, fontWeight: 700, color: "#1D4ED8", marginTop: 1 }}>
                {premiumCompareLabel}
              </Text>
              <Text style={{ fontSize: 7.2, color: "#1F2A44", marginTop: 1 }}>
                48 pages · emails · self-editing · AEO + GEO
              </Text>
            </View>
          </View>
        ) : null}

        <Text style={s.pkgSummary}>{pkg.tagline}</Text>

        <View style={s.featGrid}>
          {pkg.features.map((feat, idx) => {
            const [t, d] = splitFeature(feat);
            return (
              <View key={idx} style={s.featCol}>
                <Text style={s.featTitle}>{t}</Text>
                {d ? <Text style={s.featDesc}>{d}</Text> : null}
              </View>
            );
          })}
        </View>

        {showSeoHighlight ? (
          <View style={s.aeoBox}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
              <Text style={{ fontSize: 8.5, fontWeight: 700, color: "#0B1733" }}>
                SEO + AEO + GEO: get found on Google and AI
              </Text>
              <View style={s.stepBadge}>
                <Text style={s.stepBadgeText}>PREMIUM ONLY</Text>
              </View>
            </View>
            <View style={{ flexDirection: "row", gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 6.5, fontWeight: 700, color: "#1D4ED8" }}>SEO · Search Engine</Text>
                <Text style={{ fontSize: 8, fontWeight: 700, color: "#0B1733", marginTop: 1 }}>Google Search</Text>
                <Text style={{ fontSize: 7.2, color: "#475569", marginTop: 1 }}>Show up when people search for your services.</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 6.5, fontWeight: 700, color: "#1D4ED8" }}>AEO · Answer Engine</Text>
                <Text style={{ fontSize: 8, fontWeight: 700, color: "#0B1733", marginTop: 1 }}>Google AI answers</Text>
                <Text style={{ fontSize: 7.2, color: "#475569", marginTop: 1 }}>Be the answer in AI summaries and voice search.</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 6.5, fontWeight: 700, color: "#1D4ED8" }}>GEO · Generative Engine</Text>
                <Text style={{ fontSize: 8, fontWeight: 700, color: "#0B1733", marginTop: 1 }}>ChatGPT &amp; Gemini</Text>
                <Text style={{ fontSize: 7.2, color: "#475569", marginTop: 1 }}>Help AI assistants recommend your business.</Text>
              </View>
            </View>
          </View>
        ) : null}

        {pkg.exclusions[0] ? <Text style={s.exclLine}>{pkg.exclusions[0]}</Text> : null}
        {upgradeNote ? <Text style={s.upgradeStrip}>{upgradeNote}</Text> : null}
      </View>
    </View>
  );
}

function WebsitePackagesDocument({ input }: { input: WebsitePackagesPdfInput }) {
  const logoBuffer = getLogoBuffer();
  const marketMeta = SUPPORTED_MARKETS[input.market];
  const pkgs = resolvePackageDefinitions(input.pricing);
  const single = pkgs.find((p) => p.key === "single_page")!;
  const business = pkgs.find((p) => p.key === "business_website")!;
  const premium = pkgs.find((p) => p.key === "premium_website")!;
  const custom = pkgs.find((p) => p.key === "custom_system")!;

  const pSingleRaw = input.pricing.packages.single_page?.[input.market] ?? null;
  const pBizRaw = input.pricing.packages.business_website?.[input.market] ?? null;
  const pPremRaw = input.pricing.packages.premium_website?.[input.market] ?? null;

  const pSingle = formatBrokerSymbolPrice(pSingleRaw, input.market) || "Custom quote";
  const pBiz = formatBrokerSymbolPrice(pBizRaw, input.market) || "Custom quote";
  const pPrem = formatBrokerSymbolPrice(pPremRaw, input.market) || "Custom quote";

  const isBizFrom = isMarketStartingPrice(input.pricing, "business_website", input.market);
  const isPremFrom = isMarketStartingPrice(input.pricing, "premium_website", input.market);

  const fmtDiscountInfo = (tier: "single_page" | "business_website" | "premium_website" | "custom_system", raw: number | null) => {
    const d = computeDiscountDetails({
      currentPrice: raw,
      discount: input.pricing.packageDiscounts?.[tier]?.[input.market],
    });
    if (!d.hasDiscount) return { badge: null as string | null, was: null as string | null };
    const saved = d.savingsAmount ? formatBrokerSymbolPrice(d.savingsAmount, input.market) : null;
    const badge = saved ? `${d.label} · Save ${saved}` : d.label;
    const was = d.originalPrice ? formatBrokerSymbolPrice(d.originalPrice, input.market) : null;
    return { badge, was };
  };
  const dSingle = fmtDiscountInfo("single_page", pSingleRaw);
  const dBiz = fmtDiscountInfo("business_website", pBizRaw);
  const dPrem = fmtDiscountInfo("premium_website", pPremRaw);
  const dCustom = fmtDiscountInfo("custom_system", null);

  const deltaNum =
    typeof pPremRaw === "number" && typeof pBizRaw === "number" && pPremRaw > pBizRaw
      ? pPremRaw - pBizRaw
      : null;
  const deltaStr = deltaNum ? formatBrokerSymbolPrice(deltaNum, input.market) : null;

  const matrixRows = input.pricing.comparisonRows || [];
  const commonFooter = `${input.publicEmail} · WhatsApp ${input.publicWhatsapp} · janidudev.com`;
  const audienceTag =
    input.market === "AU"
      ? "AUSTRALIAN"
      : input.market === "US"
      ? "US"
      : input.market === "LK"
      ? "SRI LANKAN"
      : "UK";

  return (
    <Document
      title={`Website Packages · ${marketMeta.name} | ${input.siteName}`}
      author="Web by Janidu"
    >
      {/* PAGE 1: OVERVIEW & MATRIX */}
      <Page size="A4" style={s.page}>
        <TopBar rightLabel={`WEBSITE PACKAGES · ${marketMeta.name.toUpperCase()}`} logoBuffer={logoBuffer} />

        <View style={s.heroBox}>
          <GradBackdrop id="heroBg" width={540} height={155} />
          <View style={s.heroPillTop}>
            <Text style={s.heroPillTopText}>WEBSITES FOR {audienceTag} SMALL BUSINESSES</Text>
          </View>
          <Text style={s.heroTitle}>Website packages</Text>
          <Text style={s.heroSub}>
            From a single page that brings in enquiries through WhatsApp to a custom system for managing bookings, customers and day-to-day operations.
          </Text>
          <View style={s.heroPillsRow}>
            <View style={s.heroChip}><Text style={s.heroChipText}>One-time fees in {marketMeta.currency}</Text></View>
            <View style={s.heroChip}><Text style={s.heroChipText}>Written quote first</Text></View>
            <View style={s.heroChip}><Text style={s.heroChipText}>Mobile-friendly</Text></View>
            <View style={s.heroChip}><Text style={s.heroChipText}>50% to start · 50% at launch</Text></View>
          </View>
        </View>

        <View style={s.triRow}>
          <View style={s.triCard}>
            <Text style={s.triTitle}>Need an enquiry form?</Text>
            <Text style={s.triText}>Start with <Text style={s.triAccent}>Business.</Text></Text>
          </View>
          <View style={s.triCard}>
            <Text style={s.triTitle}>Want SEO, AEO &amp; GEO?</Text>
            <Text style={s.triText}>
              Get found on Google and AI with{" "}
              <Text style={s.triAccent}>
                Premium{deltaStr ? `, ${isPremFrom ? "from " : "only "}${deltaStr} more.` : "."}
              </Text>
            </Text>
          </View>
          <View style={s.triCard}>
            <Text style={s.triTitle}>Need bookings or records?</Text>
            <Text style={s.triText}>Ask for a <Text style={s.triAccent}>custom system.</Text></Text>
          </View>
        </View>

        <View style={s.matrixWrap}>
          <View style={s.matrixHead}>
            <View style={s.matrixHeadFeature}>
              <Text style={s.matrixHeadFeatureLabel}>Compare features</Text>
            </View>
            <View style={s.matrixHeadTier}>
              <Text style={s.tierNum}>01</Text>
              <Text style={s.tierHeadName}>Single Page</Text>
            </View>
            <View style={s.matrixHeadTier}>
              <Text style={s.tierNum}>02</Text>
              <Text style={s.tierHeadName}>Business</Text>
            </View>
            <View style={s.matrixHeadBest}>
              <View style={s.bestPill}><Text style={s.bestPillText}>BEST VALUE</Text></View>
              <Text style={s.tierNum}>03</Text>
              <Text style={s.tierHeadName}>Premium</Text>
            </View>
            <View style={s.matrixHeadTier}>
              <Text style={s.tierNum}>04</Text>
              <Text style={s.tierHeadName}>Full System</Text>
            </View>
          </View>

          <View style={s.matrixFeeRow}>
            <Text style={s.matrixCellLabel}>Development fee</Text>
            <View style={s.matrixCellVal}>
              {dSingle.badge ? <Text style={{ fontSize: 6.2, fontWeight: 700, color: "#DC2626", marginBottom: 1 }}>{dSingle.badge}</Text> : null}
              {dSingle.was ? <Text style={{ fontSize: 7, color: "#64748B", textDecoration: "line-through" }}>{dSingle.was}</Text> : null}
              <Text style={s.feeVal}>{pSingle}</Text>
            </View>
            <View style={s.matrixCellVal}>
              {dBiz.badge ? <Text style={{ fontSize: 6.2, fontWeight: 700, color: "#DC2626", marginBottom: 1 }}>{dBiz.badge}</Text> : null}
              {dBiz.was ? <Text style={{ fontSize: 7, color: "#64748B", textDecoration: "line-through" }}>{dBiz.was}</Text> : null}
              {isBizFrom && pBiz !== "Custom quote" ? <Text style={s.feeFrom}>FROM</Text> : null}
              <Text style={s.feeVal}>{pBiz}</Text>
            </View>
            <View style={s.matrixCellValBest}>
              {dPrem.badge ? <Text style={{ fontSize: 6.2, fontWeight: 700, color: "#DC2626", marginBottom: 1 }}>{dPrem.badge}</Text> : null}
              {dPrem.was ? <Text style={{ fontSize: 7, color: "#64748B", textDecoration: "line-through" }}>{dPrem.was}</Text> : null}
              {isPremFrom && pPrem !== "Custom quote" ? <Text style={s.feeFrom}>FROM</Text> : null}
              <Text style={s.feeValBest}>{pPrem}</Text>
              {deltaStr ? <Text style={s.feeDelta}>+{deltaStr} vs Business</Text> : null}
            </View>
            <View style={s.matrixCellVal}>
              {dCustom.badge ? <Text style={{ fontSize: 6.2, fontWeight: 700, color: "#DC2626", marginBottom: 1 }}>{dCustom.badge}</Text> : null}
              <Text style={s.feeVal}>Custom quote</Text>
            </View>
          </View>

          {matrixRows.map((row, idx) => (
            <View key={idx} style={s.matrixRow}>
              <Text style={s.matrixCellLabel}>{row.label}</Text>
              <View style={s.matrixCellVal}>{renderMatrixCellText(row.values.single_page)}</View>
              <View style={s.matrixCellVal}>{renderMatrixCellText(row.values.business_website)}</View>
              <View style={s.matrixCellValBest}>{renderMatrixCellText(row.values.premium_website)}</View>
              <View style={s.matrixCellVal}>{renderMatrixCellText(row.values.custom_system)}</View>
            </View>
          ))}
        </View>

        <Text style={s.footnote}>
          An enquiry is a request, not a confirmed booking. All packages include mobile-friendly design and direct contact links. Domain, hosting and ongoing care are separate.
        </Text>
        <PageFooter leftText={commonFooter} pageNum="01 / 04" />
      </Page>

      {/* PAGE 2: PACKAGES 01-02 */}
      <Page size="A4" style={s.page}>
        <TopBar rightLabel="PACKAGES 01 & 02" logoBuffer={logoBuffer} />
        <Text style={s.sectionEyebrow}>SHOWCASE OR COLLECT ENQUIRIES</Text>
        <Text style={s.sectionHeading}>A professional website, without the admin.</Text>
        <Text style={s.sectionLead}>
          For businesses that want a polished website without managing its content.
        </Text>

        <PackageDetailCard pkg={single} priceDisplay={pSingle} isFrom={false} discountBadge={dSingle.badge} wasPriceDisplay={dSingle.was} />
        <PackageDetailCard
          pkg={business}
          priceDisplay={pBiz}
          discountBadge={dBiz.badge}
          wasPriceDisplay={dBiz.was}
          isFrom={isBizFrom && pBiz !== "Custom quote"}
          upgradeNote={
            deltaStr
              ? `Upgrade from ${deltaStr} more: Premium adds 28 extra pages, enquiry emails, self-editing and AEO + GEO for AI search.`
              : null
          }
        />
        <PageFooter leftText={commonFooter} pageNum="02 / 04" />
      </Page>

      {/* PAGE 3: PACKAGES 03-04 */}
      <Page size="A4" style={s.page}>
        <TopBar rightLabel="PACKAGES 03 & 04" logoBuffer={logoBuffer} />
        <PackageDetailCard
          pkg={premium}
          priceDisplay={pPrem}
          discountBadge={dPrem.badge}
          wasPriceDisplay={dPrem.was}
          isFrom={isPremFrom && pPrem !== "Custom quote"}
          useGradientHeader
          showBusinessVsPremium
          businessCompareLabel={pBiz === "Custom quote" ? pBiz : isBizFrom ? `From ${pBiz}` : pBiz}
          premiumCompareLabel={pPrem === "Custom quote" ? pPrem : isPremFrom ? `From ${pPrem}` : pPrem}
          deltaBadge={deltaStr ? `+ ${deltaStr}` : null}
          showSeoHighlight
        />
        <PackageDetailCard pkg={custom} priceDisplay="Custom quote" isFrom={false} discountBadge={dCustom.badge} />
        <PageFooter leftText={commonFooter} pageNum="03 / 04" />
      </Page>

      {/* PAGE 4: PAYMENT & LAUNCH */}
      <Page size="A4" style={s.page}>
        <TopBar rightLabel="PAYMENT & LAUNCH" logoBuffer={logoBuffer} />
        <Text style={s.sectionEyebrow}>HOW A PROJECT RUNS</Text>
        <Text style={s.sectionHeading}>From written quote to launch.</Text>
        <Text style={s.sectionLead}>
          The development fee is a one-time charge. Your written quote sets out the work, the timeline and any recurring costs, before you pay anything.
        </Text>

        <View style={s.stepGrid}>
          <View style={s.stepCard}>
            <View style={s.stepTop}><Text style={s.stepNum}>STEP 01</Text></View>
            <Text style={s.featTitle}>Share your project</Text>
            <Text style={s.featDesc}>Tell me what you need. I send a written quote with scope, price and timeline.</Text>
          </View>
          <View style={s.stepCard}>
            <View style={s.stepTop}>
              <Text style={s.stepNum}>STEP 02</Text>
              <View style={s.stepBadge}><Text style={s.stepBadgeText}>50%</Text></View>
            </View>
            <Text style={s.featTitle}>Deposit to start</Text>
            <Text style={s.featDesc}>Pay 50% after approving the quote. Development begins once it is received.</Text>
          </View>
          <View style={s.stepCard}>
            <View style={s.stepTop}><Text style={s.stepNum}>STEP 03</Text></View>
            <Text style={s.featTitle}>Private preview</Text>
            <Text style={s.featDesc}>Test the site on your phone and computer and request your included revisions.</Text>
          </View>
          <View style={s.stepCard}>
            <View style={s.stepTop}>
              <Text style={s.stepNum}>STEP 04</Text>
              <View style={s.stepBadge}><Text style={s.stepBadgeText}>50%</Text></View>
            </View>
            <Text style={s.featTitle}>Approve &amp; launch</Text>
            <Text style={s.featDesc}>Pay the remaining 50% before launch. I publish the site and hand over access.</Text>
          </View>
        </View>

        <View style={{ flexDirection: "row", gap: 8, marginBottom: 8 }}>
          <View style={s.triCard}>
            <Text style={s.triTitle}>What you provide</Text>
            <Text style={s.triText}>
              Your logo, service details, contact information and photos you have permission to use. Each package covers its stated page limits and revision rounds.
            </Text>
          </View>
          <View style={s.triCard}>
            <Text style={s.triTitle}>Domain, hosting &amp; support</Text>
            <Text style={s.triText}>{input.pricing.hostingNote}</Text>
          </View>
        </View>

        <View style={[s.triCard, { marginBottom: 12 }]}>
          <Text style={s.triTitle}>Agreed in writing before we start</Text>
          <Text style={s.triText}>
            Your quote confirms the pages, features, delivery timeline and handover. For a custom system, we also agree who needs access and how backups and day-to-day support will work.
          </Text>
        </View>

        <View style={s.whyNavy}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 10 }}>
            <Text style={{ fontSize: 12.5, fontWeight: 700, color: "#FFFFFF" }}>Why work with me</Text>
            <Text style={{ fontSize: 7.2, fontWeight: 700, color: "#93C5FD", letterSpacing: 1 }}>WEB BY JANIDU · SRI LANKA</Text>
          </View>
          <View style={s.featGrid}>
            {[
              ["✓ One person, start to finish", "You work directly with me from first draft to launch, with no agency handoffs."],
              ["✓ Qualified engineer", "BEng (Hons) Software Engineering, London Metropolitan University."],
              ["✓ Real booking experience", "Commercial work on booking platforms, client intake portals and business software."],
              ["✓ No surprises", "Price, pages and timeline fixed in a written quote before any deposit."],
              ["✓ Your accounts, your site", "Domain and hosting stay in your own name and accounts."],
              ["✓ Quick replies", "Usually within one business day (GMT+5:30)."],
            ].map(([title, desc], idx) => (
              <View key={idx} style={{ width: "31%", marginBottom: 6 }}>
                <Text style={{ fontSize: 8, fontWeight: 700, color: "#FFFFFF", marginBottom: 2 }}>{title}</Text>
                <Text style={{ fontSize: 7.1, color: "#CBD5E1", lineHeight: 1.35 }}>{desc}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={s.ctaGrad}>
          <GradBackdrop id="ctaBg" width={540} height={110} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13.5, fontWeight: 700, color: "#FFFFFF", marginBottom: 4 }}>
              Tell me what your website needs to do
            </Text>
            <Text style={{ fontSize: 8.2, color: "#E2E8F0", lineHeight: 1.4 }}>
              Share your business type, the services you want to show, and whether you need enquiries, confirmed bookings or online sales. I will recommend the right package.
            </Text>
          </View>
          <View style={s.contactWhiteCard}>
            <View style={s.contactKv}>
              <Text style={{ fontSize: 7.5, color: "#475569" }}>Email</Text>
              <Text style={{ fontSize: 7.8, fontWeight: 700, color: "#0B1733" }}>{input.publicEmail}</Text>
            </View>
            <View style={s.contactKv}>
              <Text style={{ fontSize: 7.5, color: "#475569" }}>WhatsApp</Text>
              <Text style={{ fontSize: 7.8, fontWeight: 700, color: "#0B1733" }}>{input.publicWhatsapp}</Text>
            </View>
            <View style={s.contactKv}>
              <Text style={{ fontSize: 7.5, color: "#475569" }}>Portfolio</Text>
              <Text style={{ fontSize: 7.8, fontWeight: 700, color: "#0B1733" }}>janidudev.com</Text>
            </View>
            <View style={[s.contactKv, { borderBottomWidth: 0 }]}>
              <Text style={{ fontSize: 7.5, color: "#475569" }}>Based in</Text>
              <Text style={{ fontSize: 7.8, fontWeight: 700, color: "#0B1733" }}>{input.locationText}</Text>
            </View>
          </View>
        </View>

        <PageFooter
          leftText={`© ${new Date().getFullYear()} Web by Janidu · Prices in ${marketMeta.currencyFullName}`}
          pageNum="04 / 04"
        />
      </Page>
    </Document>
  );
}

export async function renderWebsitePackagesPdfBuffer(
  input: WebsitePackagesPdfInput
): Promise<Buffer> {
  ensureFonts();
  return renderToBuffer(<WebsitePackagesDocument input={input} />);
}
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
  StyleSheet,
  Svg,
  Text,
  View,
  renderToBuffer,
} from "@react-pdf/renderer";
import { INVOICE_REGIONS } from "@/config/invoice-regions";
import {
  computeInvoiceTotals,
  formatInvoiceDateDisplay,
  formatMinorCurrency,
  getAmountBarLabel,
  getStageLabel,
} from "@/lib/invoices/calculations";
import type { InvoiceDocumentData } from "@/lib/invoices/types";

let fontsRegistered = false;

function loadFontDataUri(filename: string): string {
  const fullPath = path.join(process.cwd(), "public", "fonts", filename);
  const buf = fs.readFileSync(fullPath);
  return `data:font/ttf;base64,${buf.toString("base64")}`;
}

let cachedLogoBuffer: Buffer | null = null;
function getLogoBuffer(): Buffer | null {
  if (cachedLogoBuffer) return cachedLogoBuffer;
  const logoPath = path.join(process.cwd(), "public", "logo-ribbon.png");
  if (!fs.existsSync(logoPath)) return null;
  cachedLogoBuffer = fs.readFileSync(logoPath);
  return cachedLogoBuffer;
}

function ensureFontsRegistered() {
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
  Font.registerHyphenationCallback((word) => [word]);
  fontsRegistered = true;
}

const styles = StyleSheet.create({
  page: {
    backgroundColor: "#FFFFFF",
    color: "#0B1733",
    fontFamily: "Inter",
    fontSize: 9.75,
    lineHeight: 1.45,
    paddingBottom: 56,
  },
  headerBand: {
    position: "relative",
    paddingTop: 26,
    paddingBottom: 22,
    paddingHorizontal: 36,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    color: "#FFFFFF",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  logo: {
    height: 33,
    width: 46,
    objectFit: "contain",
  },
  brandTitle: {
    fontSize: 14.25,
    fontWeight: 700,
    color: "#FFFFFF",
  },
  brandSub: {
    fontSize: 8.6,
    color: "#DBEAFE",
    marginTop: 1,
  },
  headerRight: {
    alignItems: "flex-end",
  },
  docTitle: {
    fontSize: 25.5,
    fontWeight: 700,
    lineHeight: 1.05,
    color: "#FFFFFF",
  },
  docNo: {
    marginTop: 5,
    fontSize: 9,
    color: "#E0F2FE",
  },
  stampPaid: {
    position: "absolute",
    right: 42,
    top: 122,
    borderWidth: 2.5,
    borderColor: "#1D4ED8",
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 3,
    transform: "rotate(-8deg)",
    opacity: 0.85,
  },
  stampPaidText: {
    fontSize: 19.5,
    fontWeight: 700,
    color: "#1D4ED8",
    letterSpacing: 2,
  },
  stampVoid: {
    position: "absolute",
    right: 42,
    top: 122,
    borderWidth: 2.5,
    borderColor: "#0A1A3F",
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 3,
    transform: "rotate(-8deg)",
    opacity: 0.85,
  },
  stampVoidText: {
    fontSize: 19.5,
    fontWeight: 700,
    color: "#0A1A3F",
    letterSpacing: 2,
  },
  body: {
    paddingHorizontal: 36,
    paddingTop: 22,
  },
  metaRow: {
    flexDirection: "row",
    gap: 18,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  metaColClient: {
    flex: 1.2,
  },
  metaColFrom: {
    flex: 1,
  },
  metaColDetails: {
    flex: 1,
  },
  sectionLabel: {
    fontSize: 8.25,
    fontWeight: 700,
    color: "#1D4ED8",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  metaBig: {
    fontSize: 10.5,
    fontWeight: 600,
    color: "#0B1733",
    marginBottom: 2,
  },
  metaText: {
    fontSize: 9.75,
    color: "#1F2A44",
    lineHeight: 1.45,
  },
  kvRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 2.5,
  },
  kvKey: {
    fontSize: 9.5,
    color: "#475569",
  },
  kvVal: {
    fontSize: 9.5,
    fontWeight: 600,
    color: "#0B1733",
    textAlign: "right",
  },
  projectRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    gap: 12,
  },
  projectLabel: {
    fontSize: 9,
    color: "#475569",
    marginBottom: 2,
  },
  projectName: {
    fontSize: 11.25,
    fontWeight: 600,
    color: "#0B1733",
  },
  chipOutline: {
    borderWidth: 1.25,
    borderColor: "#1D4ED8",
    borderRadius: 99,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  chipOutlineText: {
    fontSize: 8.25,
    fontWeight: 700,
    color: "#1D4ED8",
  },
  chipPaid: {
    borderWidth: 1.25,
    borderColor: "#1D4ED8",
    backgroundColor: "#1D4ED8",
    borderRadius: 99,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  chipPaidText: {
    fontSize: 8.25,
    fontWeight: 700,
    color: "#FFFFFF",
  },
  tableHeader: {
    flexDirection: "row",
    borderBottomWidth: 1.25,
    borderBottomColor: "#0B1733",
    paddingTop: 10,
    paddingBottom: 6,
  },
  thDesc: {
    flex: 1,
    fontSize: 8.25,
    fontWeight: 700,
    color: "#475569",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  thNum: {
    width: 48,
    fontSize: 8.25,
    fontWeight: 700,
    color: "#475569",
    textTransform: "uppercase",
    letterSpacing: 0.4,
    textAlign: "right",
  },
  thMoney: {
    width: 82,
    fontSize: 8.25,
    fontWeight: 700,
    color: "#475569",
    textTransform: "uppercase",
    letterSpacing: 0.4,
    textAlign: "right",
  },
  tr: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    paddingVertical: 9,
  },
  tdDesc: {
    flex: 1,
    paddingRight: 10,
  },
  itemName: {
    fontSize: 9.75,
    fontWeight: 600,
    color: "#0B1733",
  },
  itemDetails: {
    fontSize: 9,
    color: "#475569",
    marginTop: 2,
    lineHeight: 1.38,
  },
  tdQty: {
    width: 48,
    textAlign: "right",
    fontSize: 9.75,
    color: "#0B1733",
  },
  tdMoney: {
    width: 82,
    textAlign: "right",
    fontSize: 9.75,
    color: "#0B1733",
  },
  totalsWrap: {
    marginTop: 12,
    alignItems: "flex-end",
  },
  totalsBox: {
    width: 240,
  },
  totalLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 3.5,
  },
  totalLineText: {
    fontSize: 9.75,
    color: "#1F2A44",
  },
  totalLineBold: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    marginTop: 3,
    paddingTop: 7,
    paddingBottom: 3.5,
  },
  totalBoldText: {
    fontSize: 9.75,
    fontWeight: 600,
    color: "#0B1733",
  },
  dueBar: {
    marginTop: 7,
    backgroundColor: "#0A1A3F",
    borderRadius: 7.5,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dueBarLabel: {
    fontSize: 9,
    color: "#E2E8F0",
    paddingRight: 8,
  },
  dueBarValue: {
    fontSize: 16.5,
    fontWeight: 700,
    color: "#FFFFFF",
  },
  lowerRow: {
    marginTop: 22,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    flexDirection: "row",
    gap: 20,
  },
  lowerCol: {
    flex: 1,
  },
  lowerText: {
    fontSize: 9.25,
    color: "#1F2A44",
    lineHeight: 1.45,
  },
  paidMethodText: {
    marginTop: 6,
    fontSize: 8.75,
    fontWeight: 600,
    color: "#1D4ED8",
  },
  footer: {
    position: "absolute",
    left: 36,
    right: 36,
    bottom: 18,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  footerText: {
    fontSize: 8.6,
    color: "#475569",
  },
  footerBold: {
    fontWeight: 600,
    color: "#0B1733",
  },
});

function InvoicePdfDocument({ data }: { data: InvoiceDocumentData }) {
  const regionMeta = INVOICE_REGIONS[data.region];
  const totals = computeInvoiceTotals({
    items: data.items,
    discountMinor: data.discountMinor,
    taxPercent: data.taxPercent,
    stage: data.stage,
    parentDepositMinor: data.depositReceivedMinor || undefined,
  });

  const isPaid = data.status === "PAID";
  const isVoid = data.status === "VOID";
  const docTitle = isPaid ? "Receipt" : "Invoice";
  const stageText = getStageLabel(data.stage);
  const chipText = isPaid ? `Paid · ${stageText}` : stageText;
  const dueBarLabel = getAmountBarLabel({ status: data.status, stage: data.stage });

  const logoBuffer = getLogoBuffer();

  const clientLines = [
    data.client.businessName,
    data.client.email,
    data.client.address,
  ]
    .map((s) => (s || "").trim())
    .filter(Boolean);

  const detailRows: Array<[string, string]> = [
    ["Issued", formatInvoiceDateDisplay(data.issueDate, data.region) || "Not set"],
    [
      isPaid ? "Paid" : "Due",
      isPaid
        ? formatInvoiceDateDisplay(data.paidAt || data.issueDate, data.region)
        : formatInvoiceDateDisplay(data.dueDate, data.region) || "Not set",
    ],
    ["Currency", regionMeta.currency],
  ];
  if (data.proposalRef?.trim()) {
    detailRows.push(["Proposal", data.proposalRef.trim()]);
  }
  if (data.parentInvoiceNumber?.trim()) {
    detailRows.push(["Deposit ref", data.parentInvoiceNumber.trim()]);
  }

  return (
    <Document title={`${docTitle} ${data.number}`} author="Web by Janidu">
      <Page size="A4" style={styles.page}>
        {/* Header Band with exact 5-stop gradient */}
        <View style={styles.headerBand}>
          <Svg
            viewBox="0 0 595.28 100"
            preserveAspectRatio="none"
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              width: "100%",
              height: "100%",
            }}
          >
            <Defs>
              <LinearGradient id="jdHeaderGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <Stop offset="0%" stopColor="#071230" />
                <Stop offset="40%" stopColor="#0F2A6B" />
                <Stop offset="72%" stopColor="#1E4FCB" />
                <Stop offset="92%" stopColor="#4FA3D9" />
                <Stop offset="100%" stopColor="#A8E3E3" />
              </LinearGradient>
            </Defs>
            <Rect x="0" y="0" width="595.28" height="100" fill="url(#jdHeaderGrad)" />
          </Svg>

          <View style={styles.headerLeft}>
            {logoBuffer ? <PdfImage src={{ data: logoBuffer, format: "png" }} style={styles.logo} /> : null}
            <View>
              <Text style={styles.brandTitle}>Web by Janidu</Text>
              <Text style={styles.brandSub}>
                Independent Web Designer &amp; Developer · Sri Lanka
              </Text>
            </View>
          </View>

          <View style={styles.headerRight}>
            <Text style={styles.docTitle}>{docTitle}</Text>
            {data.number ? <Text style={styles.docNo}>No. {data.number}</Text> : null}
          </View>
        </View>

        {isPaid ? (
          <View style={styles.stampPaid}>
            <Text style={styles.stampPaidText}>PAID</Text>
          </View>
        ) : isVoid ? (
          <View style={styles.stampVoid}>
            <Text style={styles.stampVoidText}>VOID</Text>
          </View>
        ) : null}

        <View style={styles.body}>
          {/* 3-Column Meta Row */}
          <View style={styles.metaRow}>
            <View style={styles.metaColClient}>
              <Text style={styles.sectionLabel}>Billed to</Text>
              <Text style={styles.metaBig}>{data.client.name || "Client name"}</Text>
              {clientLines.map((line, i) => (
                <Text key={i} style={styles.metaText}>
                  {line}
                </Text>
              ))}
            </View>

            <View style={styles.metaColFrom}>
              <Text style={styles.sectionLabel}>From</Text>
              <Text style={styles.metaBig}>Web by Janidu</Text>
              <Text style={styles.metaText}>Kandy, Sri Lanka</Text>
              <Text style={styles.metaText}>hello@janidudev.com</Text>
              <Text style={styles.metaText}>WhatsApp {data.fromWhatsapp}</Text>
              <Text style={styles.metaText}>janidudev.com</Text>
            </View>

            <View style={styles.metaColDetails}>
              <Text style={styles.sectionLabel}>Details</Text>
              {detailRows.map(([k, v]) => (
                <View key={k} style={styles.kvRow}>
                  <Text style={styles.kvKey}>{k}</Text>
                  <Text style={styles.kvVal}>{v}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Project Row */}
          <View style={styles.projectRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.projectLabel}>Project</Text>
              <Text style={styles.projectName}>{data.projectName || "Not set"}</Text>
            </View>
            <View style={isPaid ? styles.chipPaid : styles.chipOutline}>
              <Text style={isPaid ? styles.chipPaidText : styles.chipOutlineText}>
                {chipText}
              </Text>
            </View>
          </View>

          {/* Line Items Table (header repeats on page breaks via `fixed`) */}
          <View style={styles.tableHeader} fixed>
            <Text style={styles.thDesc}>Description</Text>
            <Text style={styles.thNum}>Qty</Text>
            <Text style={styles.thMoney}>Rate</Text>
            <Text style={styles.thMoney}>Amount</Text>
          </View>

          {totals.items.map((it, idx) => (
            <View key={it.id || idx} style={styles.tr} wrap={false}>
              <View style={styles.tdDesc}>
                <Text style={styles.itemName}>{it.name || "Item"}</Text>
                {it.details ? <Text style={styles.itemDetails}>{it.details}</Text> : null}
              </View>
              <Text style={styles.tdQty}>{String(it.qty)}</Text>
              <Text style={styles.tdMoney}>
                {formatMinorCurrency(it.rateMinor, data.region)}
              </Text>
              <Text style={styles.tdMoney}>
                {formatMinorCurrency(it.amountMinor, data.region)}
              </Text>
            </View>
          ))}

          {/* Totals Block (never splits across pages) */}
          <View style={styles.totalsWrap} wrap={false}>
            <View style={styles.totalsBox}>
              <View style={styles.totalLine}>
                <Text style={styles.totalLineText}>Subtotal</Text>
                <Text style={styles.totalLineText}>
                  {formatMinorCurrency(totals.subtotalMinor, data.region)}
                </Text>
              </View>

              {totals.discountMinor > 0 ? (
                <View style={styles.totalLine}>
                  <Text style={styles.totalLineText}>Discount</Text>
                  <Text style={styles.totalLineText}>
                    − {formatMinorCurrency(totals.discountMinor, data.region)}
                  </Text>
                </View>
              ) : null}

              {totals.taxPercent > 0 ? (
                <View style={styles.totalLine}>
                  <Text style={styles.totalLineText}>Tax ({totals.taxPercent}%)</Text>
                  <Text style={styles.totalLineText}>
                    {formatMinorCurrency(totals.taxMinor, data.region)}
                  </Text>
                </View>
              ) : null}

              <View style={styles.totalLineBold}>
                <Text style={styles.totalBoldText}>Project total</Text>
                <Text style={styles.totalBoldText}>
                  {formatMinorCurrency(totals.totalMinor, data.region)}
                </Text>
              </View>

              {data.stage === "FINAL" ? (
                <View style={styles.totalLine}>
                  <Text style={styles.totalLineText}>Deposit received (50%)</Text>
                  <Text style={styles.totalLineText}>
                    − {formatMinorCurrency(totals.depositReceivedMinor, data.region)}
                  </Text>
                </View>
              ) : null}

              <View style={styles.dueBar}>
                <Text style={styles.dueBarLabel}>{dueBarLabel}</Text>
                <Text style={styles.dueBarValue}>
                  {formatMinorCurrency(totals.amountDueMinor, data.region)}
                </Text>
              </View>
            </View>
          </View>

          {/* Payment Details & Notes */}
          <View style={styles.lowerRow} wrap={false}>
            <View style={styles.lowerCol}>
              <Text style={styles.sectionLabel}>Payment details</Text>
              <Text style={styles.lowerText}>{data.paymentDetails || ""}</Text>
              {isPaid && data.paymentMethod ? (
                <Text style={styles.paidMethodText}>Paid via {data.paymentMethod}</Text>
              ) : null}
            </View>

            <View style={styles.lowerCol}>
              <Text style={styles.sectionLabel}>Notes</Text>
              <Text style={styles.lowerText}>{data.notes || ""}</Text>
            </View>
          </View>
        </View>

        {/* Fixed Footer */}
        <View style={styles.footer} fixed>
          <Text style={styles.footerText}>
            Thank you for your business. Questions?{" "}
            <Text style={styles.footerBold}>hello@janidudev.com</Text>
          </Text>
          <Text style={styles.footerText}>
            Amounts in {regionMeta.currencyFooterName}
          </Text>
        </View>
      </Page>
    </Document>
  );
}

export async function renderInvoicePdfBuffer(
  data: InvoiceDocumentData
): Promise<Buffer> {
  ensureFontsRegistered();
  return renderToBuffer(<InvoicePdfDocument data={data} />);
}

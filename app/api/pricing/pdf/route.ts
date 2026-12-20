import { NextResponse } from "next/server";
import { getPublicRegionalPricing, getPublicSiteSettings } from "@/lib/cms/queries";
import { renderWebsitePackagesPdfBuffer } from "@/lib/pricing/pdf";
import {
  getPriceRegion,
  getRegionPdfFilename,
} from "@/lib/pricing/regions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const region = await getPriceRegion(url.searchParams.get("region"));

    const [pricing, settings] = await Promise.all([
      getPublicRegionalPricing(),
      getPublicSiteSettings(),
    ]);

    const buffer = await renderWebsitePackagesPdfBuffer({
      market: region,
      pricing,
      siteName: settings?.siteName || "JaniduDev Studio",
      publicEmail: settings?.publicEmail || "hello@janidudev.com",
      publicWhatsapp: settings?.publicWhatsapp || "+94 71 463 8030",
      locationText: settings?.locationText || "Kandy, Sri Lanka",
    });

    const filename = getRegionPdfFilename(region);
    const inline = url.searchParams.get("inline") === "1";

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${filename}"`,
        "Cache-Control": "private, no-store, max-age=0",
      },
    });
  } catch (err) {
    console.error("[api/pricing/pdf GET]", err);
    return NextResponse.json(
      { error: "Could not generate website packages PDF." },
      { status: 500 }
    );
  }
}
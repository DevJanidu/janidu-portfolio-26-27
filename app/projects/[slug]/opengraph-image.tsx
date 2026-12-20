import { ImageResponse } from "next/og";
import { profile } from "@/lib/data";
import { getPublicProjectBySlug } from "@/lib/cms/queries";
import { getProjectClassificationLabel } from "@/lib/validation/project";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Website project by JaniduDev Studio";
export const dynamic = "force-dynamic";

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  // Strictly published projects only — never leak draft titles or descriptions via OG image!
  const project = await getPublicProjectBySlug(slug, { allowPreview: false });
  if (!project) {
    return new Response("Not found", {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const title = project?.title ?? profile.publicName;
  const tagline =
    project?.shortDescription ??
    "Custom websites and business software by JaniduDev Studio";
  const category = project
    ? getProjectClassificationLabel(project.classification)
    : "Portfolio";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background: "#FAF9F6",
          color: "#111827",
          fontFamily: "system-ui, -apple-system, sans-serif",
          borderTop: "10px solid #1D4ED8",
        }}
      >
        <div
          style={{
            color: "#1D4ED8",
            fontSize: 24,
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: 1.5,
            display: "flex",
          }}
        >
          {category}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              color: "#111827",
              fontSize: 64,
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: -1.5,
              display: "flex",
            }}
          >
            {title}
          </div>
          <div
            style={{
              color: "#4B5563",
              fontSize: 28,
              fontWeight: 400,
              lineHeight: 1.4,
              maxWidth: 980,
              display: "flex",
            }}
          >
            {tagline.slice(0, 160)}
          </div>
        </div>

        <div
          style={{
            color: "#4B5563",
            fontSize: 24,
            fontWeight: 500,
            display: "flex",
          }}
        >
          {profile.publicName} · janidudev.com
        </div>
      </div>
    ),
    { ...size }
  );
}

import { ImageResponse } from "next/og";
import { getPostBySlug } from "@/data/blog";
import { business } from "@/lib/site";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Shah Properties — Dehradun property guides";

/**
 * Generates the link preview card for each article.
 *
 * These articles are meant to be shared on WhatsApp, which is where this
 * business actually operates, and a share with no preview image looks
 * like spam. Drawn at request time so there are no asset files to keep
 * in step with the content.
 */
export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  const title = post?.title ?? "Dehradun Property Guides";
  const category = post?.category ?? "Guide";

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
          background: "linear-gradient(135deg, #047857 0%, #0d9488 55%, #1d4ed8 100%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              alignSelf: "flex-start",
              padding: "8px 22px",
              borderRadius: "999px",
              background: "rgba(255,255,255,0.18)",
              fontSize: 26,
              fontWeight: 600,
              marginBottom: 36,
            }}
          >
            {category}
          </div>

          <div
            style={{
              fontSize: title.length > 70 ? 56 : 68,
              fontWeight: 700,
              lineHeight: 1.15,
              letterSpacing: "-0.02em",
              display: "flex",
            }}
          >
            {title}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.28)",
            paddingTop: 28,
            fontSize: 28,
          }}
        >
          <div style={{ display: "flex", fontWeight: 700 }}>
            {business.name}
          </div>
          <div style={{ display: "flex", opacity: 0.85 }}>
            {business.city}, {business.state}
          </div>
        </div>
      </div>
    ),
    size
  );
}

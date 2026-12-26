import type { MetadataRoute } from "next";
import {
  hamtaAntalOrdbokSitemaps,
  hamtaOrdbokSitemapPoster,
  hamtaRedaktionellaSitemapPoster,
} from "@/lib/sitemapData";

export const dynamic = "force-static";
export const revalidate = 86400;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function renderSitemapXml(entries: MetadataRoute.Sitemap): string {
  const urls = entries
    .map((entry) => {
      const parts = [`    <loc>${escapeXml(entry.url)}</loc>`];
      if (entry.lastModified) {
        const iso =
          entry.lastModified instanceof Date
            ? entry.lastModified.toISOString()
            : String(entry.lastModified);
        parts.push(`    <lastmod>${escapeXml(iso)}</lastmod>`);
      }
      if (entry.changeFrequency) {
        parts.push(`    <changefreq>${escapeXml(entry.changeFrequency)}</changefreq>`);
      }
      if (typeof entry.priority === "number") {
        parts.push(`    <priority>${entry.priority}</priority>`);
      }
      return `  <url>\n${parts.join("\n")}\n  </url>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
}

/**
 * Statiskt genererade sitemap-delkartor för Fornsvenska.se (S07).
 * Ersätter app/sitemap.ts (generateSitemaps) så att både next dev och next build
 * fungerar sida vid sida med indexfilen i app/sitemap.xml/route.ts.
 */
export function generateStaticParams() {
  const antalOrdbok = hamtaAntalOrdbokSitemaps();
  const params: Array<{ id: string }> = [{ id: "0.xml" }];
  for (let i = 0; i < antalOrdbok; i++) {
    params.push({ id: `${i + 1}.xml` });
  }
  return params;
}

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const match = /^(\d+)\.xml$/.exec(params.id);
  if (!match) {
    return new Response("Not Found", { status: 404 });
  }

  const numId = Number(match[1]);
  const entries =
    numId === 0
      ? hamtaRedaktionellaSitemapPoster()
      : hamtaOrdbokSitemapPoster(numId - 1);

  if (!entries.length) {
    return new Response("Not Found", { status: 404 });
  }

  return new Response(renderSitemapXml(entries), {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control":
        "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}

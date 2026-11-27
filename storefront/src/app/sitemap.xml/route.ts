import { NextResponse } from "next/server";
import { API_BASE_URL } from "@/lib/api";

export const revalidate = 3600;

export async function GET() {
  let urls: Array<{
    url: string;
    lastModified: string;
    priority?: string;
    changefreq?: string;
  }> = [];
  const host = process.env.NEXT_PUBLIC_SITE_URL || "https://blackpointsec.com";

  try {
    const res = await fetch(`${API_BASE_URL}/v1/sitemap`, { next: { revalidate: 3600 } });
    if (res.ok) {
      const body = await res.json();
      urls = body.data ?? body ?? [];
    }
  } catch (err) {
    console.error("Error fetching sitemap data:", err);
  }

  // Construct XML sitemap with xhtml:link hreflang alternates for Google Search Console
  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n`;

  if (urls.length === 0) {
    const now = new Date().toISOString();
    urls = [
      { url: "/en", lastModified: now, priority: "1.0", changefreq: "daily" },
      { url: "/ar", lastModified: now, priority: "1.0", changefreq: "daily" },
      { url: "/en/products", lastModified: now, priority: "0.9", changefreq: "daily" },
      { url: "/ar/products", lastModified: now, priority: "0.9", changefreq: "daily" },
      { url: "/en/brands", lastModified: now, priority: "0.8", changefreq: "weekly" },
      { url: "/ar/brands", lastModified: now, priority: "0.8", changefreq: "weekly" },
      { url: "/en/projects", lastModified: now, priority: "0.8", changefreq: "weekly" },
      { url: "/ar/projects", lastModified: now, priority: "0.8", changefreq: "weekly" },
      { url: "/en/blog", lastModified: now, priority: "0.9", changefreq: "daily" },
      { url: "/ar/blog", lastModified: now, priority: "0.9", changefreq: "daily" },
      { url: "/en/about", lastModified: now, priority: "0.8", changefreq: "monthly" },
      { url: "/ar/about", lastModified: now, priority: "0.8", changefreq: "monthly" },
      { url: "/en/quote", lastModified: now, priority: "0.8", changefreq: "monthly" },
      { url: "/ar/quote", lastModified: now, priority: "0.8", changefreq: "monthly" },
    ];
  }

  urls.forEach((item) => {
    const escapedLoc = `${host}${item.url}`.replace(/&/g, "&amp;");
    const altEn = item.url.startsWith("/ar")
      ? `${host}${item.url.replace(/^\/ar/, "/en")}`.replace(/&/g, "&amp;")
      : `${host}${item.url}`.replace(/&/g, "&amp;");
    const altAr = item.url.startsWith("/en")
      ? `${host}${item.url.replace(/^\/en/, "/ar")}`.replace(/&/g, "&amp;")
      : `${host}${item.url}`.replace(/&/g, "&amp;");

    xml += `  <url>\n`;
    xml += `    <loc>${escapedLoc}</loc>\n`;
    xml += `    <xhtml:link rel="alternate" hreflang="en" href="${altEn}" />\n`;
    xml += `    <xhtml:link rel="alternate" hreflang="ar-EG" href="${altAr}" />\n`;
    xml += `    <xhtml:link rel="alternate" hreflang="x-default" href="${altEn}" />\n`;
    xml += `    <lastmod>${item.lastModified}</lastmod>\n`;
    xml += `    <changefreq>${item.changefreq || "daily"}</changefreq>\n`;
    xml += `    <priority>${item.priority || "0.8"}</priority>\n`;
    xml += `  </url>\n`;
  });

  xml += `</urlset>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml",
    },
  });
}

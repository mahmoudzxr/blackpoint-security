import { NextResponse } from "next/server";
import { API_BASE_URL } from "@/lib/api";

export const revalidate = 86400;

export async function GET() {
  try {
    const res = await fetch(`${API_BASE_URL}/v1/robots-txt`, { next: { revalidate: 86400 } });
    if (res.ok) {
      const body = await res.json();
      const txt = body.data?.content || body.content || "";
      if (txt) {
        return new NextResponse(txt, {
          headers: {
            "Content-Type": "text/plain",
          },
        });
      }
    }
  } catch (err) {
    console.error("Error generating robots.txt:", err);
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://blackpointsec.com";
  const fallback = `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api\nSitemap: ${siteUrl}/sitemap.xml`;
  return new NextResponse(fallback, {
    headers: {
      "Content-Type": "text/plain",
    },
  });
}

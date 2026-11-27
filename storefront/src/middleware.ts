import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { API_BASE_URL } from "@/lib/api";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Ignore static assets, next build files, sitemaps, etc.
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.includes(".") ||
    pathname === "/favicon.ico" ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml"
  ) {
    return NextResponse.next();
  }

  try {
    // Fetch active redirects from NestJS with a short timeout so middleware never blocks rendering
    const res = await fetch(`${API_BASE_URL}/v1/redirects`, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(2000),
    });

    if (res.ok) {
      const body = await res.json();
      const redirects: Array<{ sourcePath: string; targetPath: string; statusCode: number }> =
        body.data ?? body ?? [];

      const match = Array.isArray(redirects)
        ? redirects.find((r) => r.sourcePath.toLowerCase() === pathname.toLowerCase())
        : null;

      if (match) {
        const targetUrl = match.targetPath.startsWith("http")
          ? new URL(match.targetPath)
          : new URL(match.targetPath, request.url);

        return NextResponse.redirect(targetUrl, match.statusCode || 301);
      }
    }
  } catch {
    // Continue gracefully if redirect service is unreachable
  }

  return NextResponse.next();
}

export const config = {
  // Run on all paths except static assets
  matcher: "/((?!_next/static|_next/image|favicon.ico).*)",
};

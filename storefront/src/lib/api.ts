let dynamicApiUrl =
  process.env.NODE_ENV === "production"
    ? "https://api.blackpointsec.com"
    : "http://localhost:5000";

if (typeof window !== "undefined") {
  const hostname = window.location.hostname;
  if (hostname.includes("blackpointsec.com")) {
    dynamicApiUrl = "https://api.blackpointsec.com";
  } else if (hostname === "localhost" || hostname === "127.0.0.1") {
    dynamicApiUrl = "http://localhost:5000";
  }
}

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || dynamicApiUrl;

export function resolveStorefrontMediaUrl(url?: string | null): string {
  if (!url) return "";
  if (url.startsWith("http://localhost:5000/uploads")) {
    return url.replace("http://localhost:5000", API_BASE_URL);
  }
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  if (url.startsWith("/uploads")) return `${API_BASE_URL}${url}`;
  return url;
}

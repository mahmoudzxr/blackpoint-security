let dynamicApiUrl =
  process.env.NODE_ENV === "production"
    ? "https://api.blackpointsec.com"
    : "http://localhost:5000";
let dynamicStorefrontUrl =
  process.env.NODE_ENV === "production"
    ? "https://blackpointsec.com"
    : "http://localhost:3000";

if (typeof window !== "undefined") {
  const hostname = window.location.hostname;
  if (hostname.includes("blackpointsec.com")) {
    dynamicApiUrl = "https://api.blackpointsec.com";
    dynamicStorefrontUrl = "https://blackpointsec.com";
  } else if (hostname === "localhost" || hostname === "127.0.0.1") {
    dynamicApiUrl = "http://localhost:5000";
    dynamicStorefrontUrl = "http://localhost:3000";
  }
}

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || dynamicApiUrl;
export const STOREFRONT_BASE_URL = process.env.NEXT_PUBLIC_STOREFRONT_URL || dynamicStorefrontUrl;

export function resolveMediaUrl(url?: string | null): string {
  if (!url) return "";
  if (url.startsWith("http://localhost:5000/uploads")) {
    return url.replace("http://localhost:5000", API_BASE_URL);
  }
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) {
    return url;
  }
  if (url.startsWith("/uploads/")) {
    return `${API_BASE_URL}${url}`;
  }
  return url;
}

export async function adminFetch(url: string, options: RequestInit = {}) {
  const token = typeof window !== "undefined" ? localStorage.getItem("admin_token") : null;
  
  const headers = new Headers(options.headers || {});
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  
  // Do not set Content-Type if uploading files via FormData
  if (!headers.has("Content-Type") && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const resolvedUrl = url.replace("http://localhost:5000", API_BASE_URL);

  const res = await fetch(resolvedUrl, {
    ...options,
    headers,
  });

  if (res.status === 401) {
    if (typeof window !== "undefined") {
      localStorage.removeItem("admin_token");
      // Prevent infinite redirect loop if already on login page
      if (!window.location.pathname.endsWith("/login")) {
        window.location.href = "/login";
      }
    }
  }

  return res;
}

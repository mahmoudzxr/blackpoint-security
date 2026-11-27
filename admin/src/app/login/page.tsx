"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/lib/LanguageContext";
import { API_BASE_URL } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { locale, setLocale, t } = useLanguage();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`${API_BASE_URL}/v1/admin/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const body = await res.json();

      if (res.ok) {
        const token = body.data?.accessToken || body.accessToken;
        if (token) {
          localStorage.setItem("admin_token", token);
          router.push("/");
        } else {
          setError("Failed to retrieve access token from server.");
        }
      } else {
        setError(body.error?.message || body.message || "Invalid credentials. Please try again.");
      }
    } catch (err) {
      console.error(err);
      setError("Unable to connect to NestJS API. Make sure the backend is running on port 5000.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md p-8 border border-primary/20 rounded-3xl bg-surface-container-high/40 glass-effect shadow-2xl relative overflow-hidden space-y-6" dir={locale === "ar" ? "rtl" : "ltr"}>
      {/* Background gradients */}
      <div className="absolute -top-16 -left-16 w-32 h-32 bg-primary/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-16 -right-16 w-32 h-32 bg-secondary/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Language Switcher */}
      <div className={`absolute top-4 ${locale === "ar" ? "left-4" : "right-4"}`}>
        <button
          onClick={() => setLocale(locale === "en" ? "ar" : "en")}
          className="flex items-center gap-1 px-2.5 py-1 rounded-lg border border-outline-variant bg-surface-container-low/30 hover:border-primary hover:text-primary text-[10px] font-semibold cursor-pointer transition-colors text-on-surface"
        >
          <span className="material-symbols-outlined text-xs">language</span>
          {locale === "en" ? "العربية" : "English"}
        </button>
      </div>

      <div className="text-center space-y-2">
        <img
          src="/logo.png"
          alt={t.adminPortal}
          className="h-16 w-auto object-contain max-h-16 mx-auto mb-2"
        />
        <h2 className="text-2xl font-bold font-headline text-on-surface">{t.adminPortal}</h2>
        <p className="text-xs text-on-surface-variant font-light tracking-wide">
          {t.adminControlCenter}
        </p>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl border border-red-500/20 bg-red-500/10 text-red-400 text-xs text-center leading-relaxed">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={`block text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-1.5 ${locale === "ar" ? "text-right" : "text-left"}`}>
            {t.emailAddress}
          </label>
          <input
            type="email"
            required
            placeholder="admin@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`w-full bg-secondary border border-outline-variant rounded-xl px-4 py-3 text-xs text-on-surface focus:border-primary focus:outline-none shadow-sm transition-all ${locale === "ar" ? "text-right" : "text-left"}`}
          />
        </div>

        <div>
          <label className={`block text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-1.5 ${locale === "ar" ? "text-right" : "text-left"}`}>
            {t.password}
          </label>
          <input
            type="password"
            required
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={`w-full bg-secondary border border-outline-variant rounded-xl px-4 py-3 text-xs text-on-surface focus:border-primary focus:outline-none shadow-sm transition-all ${locale === "ar" ? "text-right" : "text-left"}`}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 rounded-xl text-xs font-bold text-on-primary bg-primary hover:bg-primary/95 transition-all shadow-lg glow-hover disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {loading ? t.authenticating : t.signInBtn}
        </button>
      </form>
    </div>
  );
}

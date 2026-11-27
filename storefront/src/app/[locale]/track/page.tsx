"use client";

import React, { useState } from "react";
import { getTranslation } from "@/lib/translations";
import { useRouter, useParams } from "next/navigation";

interface Props {
  params: React.ComponentProps<any> & { locale: string }; // Compatible with Next 15 pages/segments
}

export default function TrackSearchPage({ params }: { params: any }) {
  const routerParams = useParams();
  // Unwrap parameters safely
  const locale = (routerParams?.locale as string) || "ar";
  const t = getTranslation(locale);
  const router = useRouter();
  const [trackingNumber, setTrackingNumber] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (trackingNumber.trim()) {
      router.push(`/${locale}/track/${trackingNumber.trim()}`);
    }
  };

  return (
    <main className="py-20 px-6 max-w-xl mx-auto w-full flex flex-col justify-center">
      <div className="text-center space-y-6">
        <span className="material-symbols-outlined text-primary text-6xl">insights</span>
        <h1 className="text-3xl font-bold font-headline text-on-surface">{t.orderTracking}</h1>
        <p className="text-on-surface-variant font-light text-sm">
          {locale === "ar"
            ? "أدخل رقم التتبع المكون من 6 أرقام والمذكور في رسالة تأكيد الطلب لمعرفة حالة التوصيل الحالية."
            : "Enter the 6-digit tracking number received during checkout to check the current delivery status."}
        </p>

        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 pt-4">
          <input
            type="text"
            required
            placeholder={t.trackSearchPlaceholder}
            value={trackingNumber}
            onChange={(e) => setTrackingNumber(e.target.value)}
            className="flex-1 bg-secondary border border-outline-variant rounded-lg px-4 py-3 text-sm text-on-surface focus:border-primary focus:outline-none"
          />
          <button
            type="submit"
            className="py-3 px-6 rounded-lg font-semibold text-sm text-on-primary bg-primary hover:bg-primary/95 glow-hover transition-all duration-200"
          >
            {t.trackBtn}
          </button>
        </form>
      </div>
    </main>
  );
}

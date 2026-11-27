"use client";

import React, { Suspense } from "react";
import { useSearchParams, useParams } from "next/navigation";
import { getTranslation } from "@/lib/translations";
import Link from "next/link";

function ConfirmationContent() {
  const searchParams = useSearchParams();
  const params = useParams();
  const locale = (params.locale as string) || "en";
  const t = getTranslation(locale);

  const orderNumber = searchParams.get("orderNumber") || "";
  const trackingNumber = searchParams.get("trackingNumber") || "";
  const whatsappUrl = searchParams.get("whatsappUrl") || "";
  const whatsappMessage = searchParams.get("whatsappMessage") || "";
  const subtotal = searchParams.get("subtotal") || "0";
  const shipping = searchParams.get("shipping") || "0";
  const total = searchParams.get("total") || "0";

  const handleCopyMessage = () => {
    if (whatsappMessage) {
      navigator.clipboard.writeText(whatsappMessage);
      alert(locale === "ar" ? "تم نسخ الرسالة إلى الحافظة!" : "Message copied to clipboard!");
    }
  };

  return (
    <div className="max-w-2xl w-full mx-auto p-8 border border-[#E2E8F0] rounded-3xl bg-white text-center space-y-6 shadow-sm font-body text-[#475569]">
      <span className="material-symbols-outlined text-[#16A34A] text-6xl">check_circle</span>
      <h2 className="text-3xl font-extrabold font-headline text-[#172033]">{t.orderCreated}</h2>
      <p className="text-[#64748B] text-sm max-w-md mx-auto leading-relaxed">{t.successMsg}</p>

      {/* Order Credentials Box */}
      <div className="grid grid-cols-2 gap-4 p-5 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] text-sm">
        <div className="text-left rtl:text-right font-semibold border-r border-[#E2E8F0] pr-4">
          <span className="text-[#64748B] block text-[10px] uppercase mb-1 tracking-wider">
            {t.orderNum}
          </span>
          <span className="text-[#172033] font-headline text-base font-bold">{orderNumber}</span>
        </div>
        <div className="text-left rtl:text-right pl-4 font-semibold">
          <span className="text-[#64748B] block text-[10px] uppercase mb-1 tracking-wider">
            {t.trackNum}
          </span>
          <span className="text-[#0284C7] font-headline text-base font-bold">{trackingNumber}</span>
        </div>
      </div>

      {/* Order Pricing Breakdown Summary */}
      <div className="border-t border-b border-[#E2E8F0] py-4 my-6 space-y-2 text-xs text-[#64748B] max-w-md mx-auto">
        <div className="flex justify-between">
          <span>{t.subtotal}</span>
          <span className="font-semibold text-[#172033] font-mono">
            {subtotal} {t.currency}
          </span>
        </div>
        <div className="flex justify-between">
          <span>{t.shipping}</span>
          <span className="font-semibold text-[#172033] font-mono">
            {shipping} {t.currency}
          </span>
        </div>
        <div className="flex justify-between text-sm font-bold text-[#172033] pt-2 border-t border-[#E2E8F0]">
          <span>{t.total}</span>
          <span className="text-[#0284C7] font-headline text-base font-mono">
            {total} {t.currency}
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="pt-2 space-y-3 max-w-md mx-auto">
        {whatsappUrl && (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex justify-center items-center py-4 px-6 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-[#16A34A] hover:bg-[#15803D] shadow-xs transition-all duration-200 cursor-pointer gap-2"
          >
            <span className="material-symbols-outlined text-sm">send</span>
            <span>{t.confirmWhatsapp}</span>
          </a>
        )}

        {whatsappMessage && (
          <button
            onClick={handleCopyMessage}
            className="w-full flex justify-center items-center py-3.5 px-6 border border-[#E2E8F0] rounded-xl text-xs font-bold uppercase tracking-wider text-[#172033] bg-[#F8FAFC] hover:bg-[#E2E8F0] transition-all duration-200 cursor-pointer gap-2"
          >
            <span className="material-symbols-outlined text-sm">content_copy</span>
            <span>{t.copymsg}</span>
          </button>
        )}

        {trackingNumber && (
          <Link
            href={`/${locale}/track/${trackingNumber}`}
            className="w-full flex justify-center items-center py-3.5 px-6 border border-[#0284C7] rounded-xl text-xs font-bold uppercase tracking-wider text-[#0284C7] hover:bg-[#0284C7] hover:text-white transition-all duration-200 cursor-pointer gap-2"
          >
            <span className="material-symbols-outlined text-sm">local_shipping</span>
            <span>{locale === "ar" ? "تتبع حالة شحن الطلب" : "Track Order Status"}</span>
          </Link>
        )}
      </div>
    </div>
  );
}

export default function OrderConfirmationPage() {
  return (
    <main className="w-full max-w-screen-2xl mx-auto px-6 py-16 flex items-center justify-center">
      <Suspense
        fallback={
          <div className="text-center py-20 text-[#64748B] font-headline font-bold">
            Loading confirmation...
          </div>
        }
      >
        <ConfirmationContent />
      </Suspense>
    </main>
  );
}

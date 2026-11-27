"use client";

import React, { useState } from "react";

export default function QuickQuoteForm({ locale }: { locale: string }) {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const isRtl = locale === "ar";

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const payload = {
      name: formData.get("name"),
      phone: formData.get("phone"),
      message: formData.get("message"),
    };

    try {
      const res = await fetch("/api/solutions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setSubmitted(true);
        e.currentTarget.reset();
      } else {
        const err = await res.json().catch(() => ({}));
        alert(err.error || "Something went wrong. Please try again.");
      }
    } catch {
      alert("Failed to request consultation. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  const titleText = isRtl ? "طلب استشارة مجانية وعرض سعر" : "Free Security Consultation & Quote";
  const subtitleText = isRtl
    ? "اترك بياناتك وسيتواصل معك أحد مهندسينا لتصميم نظامك الأمني مجاناً وتحديد التكلفة التقريبية."
    : "Request a call from our engineering team to plan your security deployment and receive a tailored quotation.";
  const namePlaceholder = isRtl ? "الاسم بالكامل" : "Full Name";
  const phonePlaceholder = isRtl ? "رقم الهاتف" : "Phone Number";
  const msgPlaceholder = isRtl
    ? "اكتب تفاصيل طلبك أو نوع المنشأة..."
    : "Describe your premises and security requirements...";
  const btnText = isRtl ? "إرسال طلب الاستشارة" : "Send Consultation Request";
  const successTitle = isRtl ? "تم إرسال طلبك بنجاح!" : "Consultation Request Sent!";
  const successDesc = isRtl
    ? "شكراً لثقتك في بلاك بوينت. سيقوم أحد مهندسينا بالاتصال بك قريباً."
    : "Thank you for contacting Black Point Security. Our engineering team will contact you shortly.";

  if (submitted) {
    return (
      <section className="py-16 bg-secondary font-body border-t border-outline-variant">
        <div className="max-w-xl mx-auto px-6">
          <div className="bg-white p-10 rounded-3xl border border-emerald-200 text-center space-y-4 shadow-sm">
            <span className="material-symbols-outlined text-4xl text-emerald-600">
              check_circle
            </span>
            <h3 className="text-xl font-bold text-on-surface">{successTitle}</h3>
            <p className="text-on-surface-variant text-xs leading-relaxed">{successDesc}</p>
            <button
              onClick={() => setSubmitted(false)}
              className="mt-4 px-6 py-2.5 border border-outline-variant rounded-xl text-xs font-semibold text-on-surface hover:border-primary transition-all cursor-pointer"
            >
              {isRtl ? "إرسال طلب آخر" : "Submit another request"}
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 bg-secondary border-t border-outline-variant font-body">
      <div className="max-w-4xl mx-auto px-6">
        <div className="bg-white p-8 md:p-12 rounded-3xl border border-outline-variant shadow-sm text-left rtl:text-right">
          <h2 className="text-2xl md:text-3xl font-bold text-on-surface mb-2 font-headline">
            {titleText}
          </h2>
          <p className="text-on-surface-variant mb-8 text-xs md:text-sm">{subtitleText}</p>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                name="name"
                required
                className="w-full bg-secondary border border-outline-variant rounded-xl p-3.5 text-xs text-on-surface outline-none focus:border-primary focus:bg-white transition-all placeholder:text-on-surface-variant"
                placeholder={namePlaceholder}
              />
              <input
                name="phone"
                required
                dir="ltr"
                className="w-full bg-secondary border border-outline-variant rounded-xl p-3.5 text-xs text-on-surface outline-none focus:border-primary focus:bg-white transition-all placeholder:text-on-surface-variant"
                placeholder={phonePlaceholder}
              />
            </div>
            <textarea
              name="message"
              required
              className="w-full bg-secondary border border-outline-variant rounded-xl p-3.5 text-xs text-on-surface outline-none focus:border-primary focus:bg-white transition-all placeholder:text-on-surface-variant"
              rows={4}
              placeholder={msgPlaceholder}
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-white font-bold py-4 rounded-xl hover:bg-primary-hover transition-all shadow-sm uppercase tracking-wider text-xs cursor-pointer"
            >
              {loading ? (isRtl ? "جاري الإرسال..." : "Sending...") : btnText}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

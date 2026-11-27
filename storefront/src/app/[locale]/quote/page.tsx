"use client";

import React, { useState, Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";

function QuoteFormContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const locale = (params?.locale as string) || "en";
  const isRtl = locale === "ar";

  const initialProduct = searchParams.get("product") || searchParams.get("brand") || "";

  const [name, setName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [productName, setProductName] = useState(initialProduct);
  const [quantity, setQuantity] = useState<number>(1);
  const [solutionCategory, setSolutionCategory] = useState("Access Control & Time Attendance");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "quote",
          name,
          companyName,
          email: email || `${phone.replace(/[^0-9]/g, "") || "client"}@blackpointsec.com`,
          phone,
          productName: productName || solutionCategory,
          quantity: Number(quantity) || 1,
          subject: `Quote Request: ${productName || solutionCategory}`,
          message: `Category: ${solutionCategory}\nCompany: ${companyName || "N/A"}\nProduct/System: ${productName || "General"}\nQuantity: ${quantity}\n\nProject Details:\n${message}`,
        }),
      });

      if (res.ok) {
        setSubmitted(true);
      } else {
        const body = await res.json().catch(() => ({}));
        setError(body.error || "Failed to submit quote request. Please try again.");
      }
    } catch (err) {
      console.error(err);
      setError("Network error while submitting quote request.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#F5F7FA] min-h-screen pb-20">
      {/* Header */}
      <section className="bg-white border-b border-[#E2E8F0] py-14 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#0284C7]/20 bg-[#F0F9FF] text-[#0284C7] text-xs font-bold uppercase tracking-wider mb-4">
            <span className="material-symbols-outlined text-[15px]">request_quote</span>
            {isRtl ? "عروض الأسعار للمركات والمشروعات" : "Commercial & Project Quotations"}
          </div>
          <h1 className="text-3xl md:text-5xl font-extrabold text-[#172033] font-headline">
            {isRtl ? "اطلب عرض سعر رسمي" : "Request a Custom Quote"}
          </h1>
          <p className="text-sm md:text-base text-[#64748B] mt-3 max-w-2xl leading-relaxed">
            {isRtl
              ? "احصل على عرض سعر مخصص لتوريد وتركيب الأنظمة الأمنية أو طلبات الكميات للمشروعات والشركات."
              : "Receive a formal quotation for bulk security hardware orders, turnkey system installations, or multi-site corporate projects."}
          </p>
        </div>
      </section>

      <main className="max-w-5xl mx-auto px-6 pt-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8">
          {submitted ? (
            <div className="bg-white border border-[#BBF7D0] rounded-3xl p-10 text-center space-y-4 shadow-xs">
              <div className="w-16 h-16 rounded-full bg-[#F0FDF4] text-[#16A34A] flex items-center justify-center mx-auto">
                <span className="material-symbols-outlined text-4xl">check_circle</span>
              </div>
              <h2 className="text-2xl font-extrabold text-[#172033] font-headline">
                {isRtl ? "تم استلام طلب عرض السعر بنجاح" : "Quote Request Received"}
              </h2>
              <p className="text-sm text-[#64748B] max-w-md mx-auto leading-relaxed">
                {isRtl
                  ? "سيتواصل معك فريق المبيعات الهندسية في بلاك بوينت سيكيوريتي قريباً بتفاصيل عرض السعر."
                  : "Thank you for contacting Black Point Security. Our commercial & engineering team will review your requirements and respond shortly."}
              </p>
              <div className="pt-4 flex justify-center gap-3">
                <button
                  onClick={() => setSubmitted(false)}
                  className="px-5 py-2.5 rounded-xl bg-[#0284C7] text-white text-xs font-bold cursor-pointer"
                >
                  {isRtl ? "إرسال طلب آخر" : "Submit Another Request"}
                </button>
                <Link
                  href={`/${locale}/products`}
                  className="px-5 py-2.5 rounded-xl bg-[#F5F7FA] border border-[#E2E8F0] text-[#172033] text-xs font-bold"
                >
                  {isRtl ? "تصفح المنتجات" : "Browse Catalog"}
                </Link>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="bg-white border border-[#E2E8F0] rounded-3xl p-6 sm:p-10 shadow-xs space-y-6"
            >
              <h2 className="text-xl font-extrabold text-[#172033] font-headline border-b border-[#E2E8F0] pb-4">
                {isRtl ? "بيانات العميل والمشروع" : "Project & Contact Information"}
              </h2>

              {error && (
                <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] text-xs font-semibold">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-[#172033] mb-1.5">
                    {isRtl ? "الاسم بالكامل *" : "Full Name *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={isRtl ? "أحمد محمد" : "Ahmed Mohamed"}
                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] focus:bg-white focus:border-[#0284C7] rounded-xl px-4 py-3 text-sm text-[#172033] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#172033] mb-1.5">
                    {isRtl ? "اسم الشركة / المؤسسة" : "Company / Organization"}
                  </label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder={isRtl ? "اسم الشركة (اختياري)" : "Company Name (Optional)"}
                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] focus:bg-white focus:border-[#0284C7] rounded-xl px-4 py-3 text-sm text-[#172033] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#172033] mb-1.5">
                    {isRtl ? "رقم الهاتف / واتساب *" : "Phone / WhatsApp *"}
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="010xxxxxxxx"
                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] focus:bg-white focus:border-[#0284C7] rounded-xl px-4 py-3 text-sm text-[#172033] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#172033] mb-1.5">
                    {isRtl ? "البريد الإلكتروني *" : "Business Email *"}
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] focus:bg-white focus:border-[#0284C7] rounded-xl px-4 py-3 text-sm text-[#172033] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[#172033] mb-1.5">
                    {isRtl ? "نوع النظام المطلوب" : "Security System Category"}
                  </label>
                  <select
                    value={solutionCategory}
                    onChange={(e) => setSolutionCategory(e.target.value)}
                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] focus:bg-white focus:border-[#0284C7] rounded-xl px-4 py-3 text-sm text-[#172033] outline-none"
                  >
                    <option value="Access Control & Time Attendance">
                      {isRtl ? "أنظمة التحكم في الدخول والحضور والانصراف" : "Access Control & Time Attendance"}
                    </option>
                    <option value="Automatic Barriers & Parking Systems">
                      {isRtl ? "البوابات الإلكترونية وأنظمة الجراجات" : "Automatic Barriers & Parking Systems"}
                    </option>
                    <option value="CCTV & Surveillance Systems">
                      {isRtl ? "كاميرات المراقبة وأنظمة التسجيل" : "CCTV & Surveillance Systems"}
                    </option>
                    <option value="Turnstiles & Pedestrian Gates">
                      {isRtl ? "بوابات مرور الأفراد (Turnstiles)" : "Turnstiles & Pedestrian Gates"}
                    </option>
                    <option value="Inspection & Metal Detection">
                      {isRtl ? "أجهزة التفتيش والكشف عن المعادن" : "Inspection & Metal Detection"}
                    </option>
                    <option value="Complete Turnkey Security Project">
                      {isRtl ? "مشروع أمني متكامل (توريد وتركيب)" : "Complete Turnkey Security Project"}
                    </option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#172033] mb-1.5">
                    {isRtl ? "الكمية التقريبية" : "Estimated Quantity"}
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] focus:bg-white focus:border-[#0284C7] rounded-xl px-4 py-3 text-sm text-[#172033] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#172033] mb-1.5">
                  {isRtl ? "موديل المنتج أو العلامة التجارية (اختياري)" : "Specific Product Model or Brand (Optional)"}
                </label>
                <input
                  type="text"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  placeholder={isRtl ? "مثال: بوابة جراج أو جهاز بصمة..." : "e.g., Barrier Gate, Biometric Terminal..."}
                  className="w-full bg-[#F8FAFC] border border-[#E2E8F0] focus:bg-white focus:border-[#0284C7] rounded-xl px-4 py-3 text-sm text-[#172033] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#172033] mb-1.5">
                  {isRtl ? "تفاصيل المشروع أو المتطلبات الفنية *" : "Project Scope & Requirements *"}
                </label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={
                    isRtl
                      ? "اذكر موقع المشروع، هل يشمل التركيب، وأي مواصفات فنية مطلوبة..."
                      : "Please describe your site location, whether installation is required, and any technical specifications..."
                  }
                  className="w-full bg-[#F8FAFC] border border-[#E2E8F0] focus:bg-white focus:border-[#0284C7] rounded-xl px-4 py-3 text-sm text-[#172033] outline-none resize-y"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold text-sm transition-colors shadow-xs cursor-pointer disabled:opacity-50"
              >
                {loading
                  ? isRtl
                    ? "جاري الإرسال..."
                    : "Submitting Request..."
                  : isRtl
                  ? "إرسال طلب عرض السعر"
                  : "Submit Quote Request"}
              </button>
            </form>
          )}
        </div>

        {/* Sidebar Direct Contact Info */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-[#E2E8F0] rounded-3xl p-6 sm:p-8 shadow-xs space-y-5">
            <h3 className="text-base font-extrabold text-[#172033] font-headline">
              {isRtl ? "التواصل المباشر مع المبيعات" : "Direct Commercial Desk"}
            </h3>
            <p className="text-xs text-[#64748B] leading-relaxed">
              {isRtl
                ? "للاستفسارات العاجلة أو طلبات المقايسات الفورية، يمكنك التواصل مباشرة مع فريقنا:"
                : "For urgent commercial inquiries or direct WhatsApp assistance, reach out to our team:"}
            </p>
            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center gap-3">
                <span className="material-symbols-outlined text-[#0284C7]">call</span>
                <div>
                  <span className="block text-[10px] text-[#64748B] uppercase font-bold">
                    {isRtl ? "المبيعات والمشروعات" : "Sales & Projects"}
                  </span>
                  <a href="tel:01036450491" className="font-bold text-[#172033] hover:text-[#0284C7]">
                    01036450491 / 01202799880
                  </a>
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center gap-3">
                <span className="material-symbols-outlined text-[#0284C7]">mail</span>
                <div>
                  <span className="block text-[10px] text-[#64748B] uppercase font-bold">
                    {isRtl ? "البريد الرسمي" : "Official Email"}
                  </span>
                  <a
                    href="mailto:info@blackpointsec.com"
                    className="font-bold text-[#172033] hover:text-[#0284C7]"
                  >
                    info@blackpointsec.com
                  </a>
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center gap-3">
                <span className="material-symbols-outlined text-[#0284C7]">location_on</span>
                <div>
                  <span className="block text-[10px] text-[#64748B] uppercase font-bold">
                    {isRtl ? "المقر الرئيسي" : "Headquarters"}
                  </span>
                  <span className="font-semibold text-[#172033]">
                    {isRtl ? "التجمع الخامس، القاهرة الجديدة، مصر" : "Fifth Settlement, New Cairo, Egypt"}
                  </span>
                </div>
              </div>
            </div>
            <a
              href="https://wa.me/201202799880"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 px-4 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors"
            >
              <span className="material-symbols-outlined text-base">chat</span>
              {isRtl ? "تحدث عبر واتساب الآن" : "Chat on WhatsApp"}
            </a>
          </div>
        </aside>
      </main>
    </div>
  );
}

export default function RequestQuotePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center text-sm text-[#64748B]">
          Loading quote form...
        </div>
      }
    >
      <QuoteFormContent />
    </Suspense>
  );
}

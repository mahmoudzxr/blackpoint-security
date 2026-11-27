"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import { getTranslation } from "@/lib/translations";

export default function SolutionsPage() {
  const params = useParams();
  const locale = (params.locale as string) || "en";
  const t = getTranslation(locale);
  const isRtl = locale === "ar";

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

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
      } else {
        const err = await res.json().catch(() => ({}));
        alert(err.error || "Something went wrong. Please try again.");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to request consultation. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  const solutions = [
    {
      id: "commercial",
      title: isRtl ? "الشركات والمكاتب" : "Commercial Solutions",
      desc: isRtl
        ? "أنظمة حضور وانصراف وسيطرة على الأبواب للموظفين لضمان الانضباط والأمان."
        : "Time attendance and door control systems for employees to ensure discipline and security.",
      icon: "business",
    },
    {
      id: "industrial",
      title: isRtl ? "المصانع والمخازن" : "Industrial Access",
      desc: isRtl
        ? "حلول قوية تتحمل الظروف الصعبة، بوابات هيدروليكية وأنظمة تفتيش."
        : "Rugged solutions for harsh environments, hydraulic gates, and inspection systems.",
      icon: "factory",
    },
    {
      id: "parking",
      title: isRtl ? "أنظمة الجراجات" : "Parking Systems",
      desc: isRtl
        ? "بوابات إلكترونية وقارئات RFID لتنظيم دخول وخروج السيارات بسهولة."
        : "Electronic barriers and RFID readers to streamline vehicle entry and exit.",
      icon: "local_parking",
    },
  ];

  return (
    <div className="bg-[#F5F7FA] min-h-screen text-[#172033] pb-20 font-body">
      <section className="bg-white border-b border-[#E2E8F0] py-16 px-6">
        <div className={`max-w-7xl mx-auto ${isRtl ? "text-right" : "text-left"}`}>
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F0F9FF] text-[#0284C7] border border-[#BAE6FD] text-xs font-bold uppercase tracking-wider mb-4">
            <span className="material-symbols-outlined text-[15px]">shield</span>
            {isRtl ? "حلول بلاك بوينت الهندسية" : "Integrated Security Architecture"}
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold text-[#172033] mb-4 font-headline">
            {isRtl ? "حلول أمنية" : "Security Solutions"}{" "}
            <span className="text-[#0284C7]">{isRtl ? "لكل احتياج" : "For Every Facility"}</span>
          </h1>
          <p className="text-sm md:text-base text-[#64748B] max-w-2xl leading-relaxed">
            {isRtl
              ? "نقدم مجموعة متكاملة من الأنظمة الذكية المصممة خصيصاً لتناسب طبيعة منشأتك، سواء كانت مقراً إدارياً أو مجمعاً سكنياً أو مصنعاً."
              : "We deliver a comprehensive suite of smart security systems tailored to your facility—from corporate offices and residential compounds to industrial plants."}
          </p>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-6 pt-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {solutions.map((sol) => (
            <div
              key={sol.id}
              className="group relative bg-white border border-[#E2E8F0] rounded-3xl p-8 hover:border-[#0284C7] hover:shadow-md transition-all duration-300 overflow-hidden"
            >
              <div className={`relative z-10 ${isRtl ? "text-right" : "text-left"}`}>
                <span className="w-14 h-14 bg-[#F0F9FF] text-[#0284C7] rounded-2xl flex items-center justify-center mb-6 border border-[#BAE6FD]">
                  <span className="material-symbols-outlined text-2xl">{sol.icon}</span>
                </span>
                <h3 className="text-xl font-extrabold text-[#172033] mb-3 group-hover:text-[#0284C7] transition-colors font-headline">
                  {sol.title}
                </h3>
                <p className="text-[#64748B] leading-relaxed text-sm">{sol.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Request Solution Form */}
        <div className="max-w-3xl mx-auto">
          {submitted ? (
            <div className="bg-white p-12 rounded-3xl border border-[#BBF7D0] text-center space-y-4 shadow-xs">
              <span className="material-symbols-outlined text-5xl text-[#16A34A]">check_circle</span>
              <h2 className="text-2xl font-extrabold text-[#172033]">
                {isRtl ? "تم استلام طلبك بنجاح!" : "System Request Received!"}
              </h2>
              <p className="text-[#64748B] text-sm">
                {isRtl
                  ? "شكراً لتواصلك مع بلاك بوينت. سيقوم مهندسونا بدراسة طلبك والاتصال بك لتصميم النظام الأنسب."
                  : "Thank you for contacting Black Point Security. Our systems engineers will contact you shortly."}
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="mt-4 px-6 py-2.5 bg-[#0284C7] rounded-xl text-xs font-bold text-white hover:bg-[#0369A1] transition-all cursor-pointer"
              >
                {isRtl ? "تصميم نظام آخر" : "Submit Another Request"}
              </button>
            </div>
          ) : (
            <div
              className={`bg-white p-8 md:p-12 rounded-3xl border border-[#E2E8F0] shadow-xs ${isRtl ? "text-right" : "text-left"
                }`}
            >
              <div className="text-center mb-8">
                <span className="material-symbols-outlined text-4xl text-[#0284C7] mb-3">
                  engineering
                </span>
                <h2 className="text-2xl md:text-3xl font-extrabold text-[#172033] mb-2 font-headline">
                  {isRtl ? "صمم نظامك الخاص" : "Design Your System"}
                </h2>
                <p className="text-[#64748B] text-sm">
                  {isRtl
                    ? "صف لنا احتياجاتك وسيقوم خبراؤنا بتصميم الحل الأمثل لمنشأتك."
                    : "Describe your facility requirements and our engineers will recommend the right configuration."}
                </p>
              </div>

              <form className="space-y-5" onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    name="name"
                    required
                    className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3.5 text-sm outline-none focus:bg-white focus:border-[#0284C7] transition-all text-[#172033] placeholder:text-[#94A3B8]"
                    placeholder={t.fullName}
                  />
                  <input
                    name="phone"
                    required
                    className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3.5 text-sm outline-none focus:bg-white focus:border-[#0284C7] transition-all text-[#172033] placeholder:text-[#94A3B8]"
                    placeholder={t.phone}
                  />
                </div>
                <textarea
                  name="message"
                  required
                  className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3.5 text-sm outline-none focus:bg-white focus:border-[#0284C7] transition-all text-[#172033] placeholder:text-[#94A3B8]"
                  rows={4}
                  placeholder={
                    isRtl
                      ? "صف متطلبات الأمن ومساحة المنشأة..."
                      : "Describe the facility area and specific access or surveillance requirements..."
                  }
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold py-4 rounded-xl transition-all shadow-xs uppercase tracking-wider text-xs cursor-pointer"
                >
                  {loading
                    ? isRtl
                      ? "جاري الإرسال..."
                      : "Sending..."
                    : isRtl
                      ? "طلب استشارة مجانية"
                      : "Request Free Consultation"}
                </button>
              </form>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

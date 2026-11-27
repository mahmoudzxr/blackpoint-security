"use client";

import React, { useState } from "react";

interface Hotspot {
  id: string;
  title: string;
  titleAr: string;
  desc: string;
  descAr: string;
  x: string;
  y: string;
}

const defaultHotspots: Hotspot[] = [
  {
    id: "access-control",
    title: "Biometric Access Control",
    titleAr: "جهاز التحكم بالدخول بالبصمة",
    desc: "BP-500 professional access control terminal with fingerprint and smart card recognition.",
    descAr: "جهاز تحكم احترافي بالبصمة والبطاقات الذكية مع سرعة استجابة فائقة.",
    x: "42%",
    y: "55%",
  },
  {
    id: "gates",
    title: "Smart Security Gate",
    titleAr: "بوابة أمنية ذكية",
    desc: "SG-1000 stainless steel turnstile gate for modern office security and high throughput access control.",
    descAr: "بوابات دوارة ذكية مصنوعة من الفولاذ المقاوم للصدأ ومصممة لمعدلات التدفق والربط مع الأجهزة الأمنية.",
    x: "25%",
    y: "65%",
  },
  {
    id: "cctv",
    title: "4K Outdoor Surveillance Dome",
    titleAr: "أنظمة كاميرات المراقبة",
    desc: "CCTV-4K weatherproof surveillance camera with advanced night vision and high-definition smart streaming.",
    descAr: "كاميرات مراقبة خارجية فائقة الوضوح 8 ميجابكسل مقاومة للماء مع رؤية ليلية متطورة.",
    x: "78%",
    y: "25%",
  },
];

export default function Showroom({
  locale,
  customImage,
  customHotspots,
}: {
  locale: string;
  customImage?: string;
  customHotspots?: Hotspot[] | null;
}) {
  const [activeHotspot, setActiveHotspot] = useState<string | null>(null);
  const isRtl = locale === "ar";

  const hotspotsList = customHotspots || defaultHotspots;
  const imageSrc = customImage || "/facility-map.png";

  const titleText = isRtl ? "المعرض الرقمي" : "Digital Showroom";
  const titleTextAccent = isRtl ? "التفاعلي" : "Interactive";
  const subtitleText = isRtl
    ? "استكشف أنظمتنا الأمنية الذكية المطبقة في بيئة افتراضية. تفاعل مع النقاط الأمنية لمعرفة تفاصيل الأجهزة."
    : "Explore our smart security systems deployed in a virtual facility environment. Hover over the hotspots to discover features.";

  return (
    <section className="py-20 bg-secondary border-t border-b border-outline-variant relative overflow-hidden font-body">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-4xl font-black mb-3 text-on-surface uppercase tracking-tight font-headline">
            {titleText} <span className="text-primary">{titleTextAccent}</span>
          </h2>
          <p className="text-on-surface-variant max-w-2xl mx-auto text-xs md:text-sm leading-relaxed">
            {subtitleText}
          </p>
        </div>

        <div className="relative bg-white rounded-3xl p-4 border border-outline-variant overflow-hidden shadow-md">
          <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-outline-variant bg-secondary">
            <img alt="Facility Map" className="w-full h-full object-cover" src={imageSrc} />

            {hotspotsList.map((h) => (
              <div
                key={h.id}
                className="absolute group z-20"
                style={{
                  top: h.y,
                  left: h.x,
                }}
                onMouseEnter={() => setActiveHotspot(h.id)}
                onMouseLeave={() => setActiveHotspot(null)}
              >
                <div className="w-6 h-6 bg-primary rounded-full hotspot-pulse cyan-glow relative flex items-center justify-center cursor-pointer shadow-md">
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                </div>

                <div
                  className={`absolute top-0 w-64 bg-white/95 backdrop-blur-md p-4 rounded-2xl border border-outline-variant shadow-xl text-left rtl:text-right transition-all duration-300 z-30 opacity-0 translate-x-6 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0 group-hover:pointer-events-auto ${
                    activeHotspot === h.id
                      ? "md:opacity-100 md:translate-x-0 md:pointer-events-auto"
                      : ""
                  } ${isRtl ? "right-8" : "left-8"}`}
                >
                  <p className="text-primary font-bold text-[10px] uppercase tracking-widest font-headline">
                    {h.id.replace("-", " ")}
                  </p>
                  <h4 className="font-bold text-on-surface text-xs mb-1 mt-0.5">
                    {isRtl ? h.titleAr : h.title}
                  </h4>
                  <p className="text-[11px] text-on-surface-variant leading-relaxed">
                    {isRtl ? h.descAr : h.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import Image from "next/image";

interface FloatingBadgesProps {
  locale: string;
}

export default function FloatingBadges({ locale }: FloatingBadgesProps) {
  const isRtl = locale === "ar";
  const whatsappUrl = "https://wa.me/201202799880";
  const facebookUrl = "https://www.facebook.com/Blackpointsecirt?mibextid=ZbWKwL";

  return (
    <div
      className={`fixed bottom-6 z-40 flex flex-col gap-3 p-2 bg-white/95 backdrop-blur-md border border-outline-variant rounded-2xl shadow-lg transition-all duration-300 ${
        isRtl ? "left-4 md:left-6" : "right-4 md:right-6"
      }`}
    >
      {/* WhatsApp Badge */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="block relative group cursor-pointer transition-transform duration-300 hover:scale-105"
        aria-label="Contact us on WhatsApp"
      >
        <div className="relative w-12 h-12 md:w-14 md:h-14 overflow-hidden rounded-xl bg-emerald-50 border border-emerald-200 group-hover:border-emerald-400 shadow-xs transition-all duration-300">
          <Image
            src="/wp-badge.png"
            alt="WhatsApp Badge"
            fill
            className="object-contain p-1"
            sizes="(max-width: 768px) 48px, 56px"
          />
        </div>
      </a>

      {/* Facebook Badge */}
      <a
        href={facebookUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="block relative group cursor-pointer transition-transform duration-300 hover:scale-105"
        aria-label="Visit our Facebook page"
      >
        <div className="relative w-12 h-12 md:w-14 md:h-14 overflow-hidden rounded-xl bg-sky-50 border border-sky-200 group-hover:border-sky-400 shadow-xs transition-all duration-300">
          <Image
            src="/fb-badge.png"
            alt="Facebook Badge"
            fill
            className="object-contain p-1"
            sizes="(max-width: 768px) 48px, 56px"
          />
        </div>
      </a>
    </div>
  );
}

import React from "react";
import Link from "next/link";
import { getTranslation } from "@/lib/translations";

interface FooterProps {
  locale: string;
}

export default function Footer({ locale }: FooterProps) {
  const t = getTranslation(locale);
  const isAr = locale === "ar";

  return (
    <footer className="w-full bg-secondary border-t border-outline-variant py-14 px-6 mt-auto font-body text-on-surface-variant">
      <div className="max-w-screen-2xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
        {/* Column 1: Brand Info */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt={t.companyName}
              className="h-11 w-auto object-contain"
            />
            <span className="font-display text-sm font-bold text-on-surface tracking-wider">
              BLACK POINT SECURITY
            </span>
          </div>
          <p className="text-xs leading-relaxed max-w-md text-on-surface-variant">
            {isAr
              ? "شركة رائدة في تكنولوجيا الأنظمة الأمنية المتكاملة، أنظمة التحكم في الدخول، البوابات الإلكترونية، وأنظمة المراقبة الذكية للمنشآت السكنية والتجارية والصناعية في مصر."
              : "Trusted security technology & engineering partner providing access control systems, automatic barriers, turnstile gates, and enterprise CCTV surveillance across Egypt."}
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              prefetch={false}
              href={`/${locale}/quote`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-white text-xs font-bold hover:bg-primary-hover transition-colors"
            >
              <span className="material-symbols-outlined text-[15px]">request_quote</span>
              {isAr ? "اطلب عرض سعر" : "Request a Quote"}
            </Link>
            <Link
              prefetch={false}
              href={`/${locale}/about#contact`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white border border-outline-variant text-on-surface text-xs font-bold hover:border-primary hover:text-primary transition-colors"
            >
              <span className="material-symbols-outlined text-[15px]">support_agent</span>
              {isAr ? "تواصل مع فريقنا" : "Contact Our Team"}
            </Link>
          </div>
        </div>

        {/* Column 2: Solutions & Catalog */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-on-surface uppercase tracking-wider font-display">
            {isAr ? "الأنظمة والحلول" : "Security Solutions"}
          </h4>
          <ul className="space-y-2 text-xs">
            <li>
              <Link
                prefetch={false}
                href={`/${locale}/products?category=access-control`}
                className="hover:text-primary transition-colors"
              >
                {t.accessDesc}
              </Link>
            </li>
            <li>
              <Link
                prefetch={false}
                href={`/${locale}/products?category=gates`}
                className="hover:text-primary transition-colors"
              >
                {t.gatesDesc}
              </Link>
            </li>
            <li>
              <Link
                prefetch={false}
                href={`/${locale}/products?category=cctv`}
                className="hover:text-primary transition-colors"
              >
                {t.cctvDesc}
              </Link>
            </li>
            <li>
              <Link
                prefetch={false}
                href={`/${locale}/brands`}
                className="hover:text-primary transition-colors"
              >
                {isAr ? "الماركات العالمية" : "Our Brands"}
              </Link>
            </li>
            <li>
              <Link
                prefetch={false}
                href={`/${locale}/projects`}
                className="hover:text-primary transition-colors"
              >
                {isAr ? "سابقة الأعمال والمشاريع" : "Completed Projects"}
              </Link>
            </li>
            <li>
              <Link
                prefetch={false}
                href={`/${locale}/blog`}
                className="hover:text-primary transition-colors"
              >
                {isAr ? "المدونة التقنية" : "Security Blog"}
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 3: Services & Policies */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-on-surface uppercase tracking-wider font-display">
            {isAr ? "الخدمات والسياسات" : "Services & Policies"}
          </h4>
          <ul className="space-y-2 text-xs">
            <li>
              <Link
                prefetch={false}
                href={`/${locale}/about`}
                className="hover:text-primary transition-colors"
              >
                {isAr ? "من نحن" : "About Us"}
              </Link>
            </li>
            <li>
              <Link
                prefetch={false}
                href={`/${locale}/pages/installation-services`}
                className="hover:text-primary transition-colors"
              >
                {isAr ? "خدمات التركيب والتشغيل" : "Installation Services"}
              </Link>
            </li>
            <li>
              <Link
                prefetch={false}
                href={`/${locale}/pages/maintenance-services`}
                className="hover:text-primary transition-colors"
              >
                {isAr ? "عقود الصيانة والدعم الفني" : "Maintenance & Support"}
              </Link>
            </li>
            <li>
              <Link
                prefetch={false}
                href={`/${locale}/pages/warranty-policy`}
                className="hover:text-primary transition-colors"
              >
                {isAr ? "سياسة الضمان" : "Warranty Policy"}
              </Link>
            </li>
            <li>
              <Link
                prefetch={false}
                href={`/${locale}/pages/shipping-policy`}
                className="hover:text-primary transition-colors"
              >
                {isAr ? "سياسة الشحن والتوصيل" : "Shipping & Delivery"}
              </Link>
            </li>
            <li>
              <Link
                prefetch={false}
                href={`/${locale}/pages/returns-and-refunds`}
                className="hover:text-primary transition-colors"
              >
                {isAr ? "سياسة الاستبدال والاسترجاع" : "Returns & Refunds"}
              </Link>
            </li>
            <li>
              <Link
                prefetch={false}
                href={`/${locale}/pages/faq`}
                className="hover:text-primary transition-colors"
              >
                {isAr ? "الأسئلة الشائعة" : "Frequently Asked Questions"}
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 4: Verified Contact Info */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-on-surface uppercase tracking-wider font-display">
            {t.contactUs}
          </h4>
          <ul className="space-y-2.5 text-xs">
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-[15px] text-primary mt-0.5">
                location_on
              </span>
              <span>
                {isAr
                  ? "التجمع الخامس، القاهرة الجديدة، القاهرة، مصر"
                  : "Fifth Settlement, New Cairo, Cairo, Egypt"}
              </span>
            </li>
            <li className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[15px] text-primary">phone</span>
              <a
                href="tel:+201036450491"
                className="hover:text-primary transition-colors font-mono"
                dir="ltr"
              >
                01036450491
              </a>
            </li>
            <li className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[15px] text-primary">phone</span>
              <a
                href="tel:+201202799880"
                className="hover:text-primary transition-colors font-mono"
                dir="ltr"
              >
                01202799880
              </a>
            </li>
            <li className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[15px] text-primary">phone</span>
              <a
                href="tel:+201036451684"
                className="hover:text-primary transition-colors font-mono"
                dir="ltr"
              >
                01036451684
              </a>
            </li>
            <li className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[15px] text-primary">mail</span>
              <a
                href="mailto:info@blackpointsec.com"
                className="hover:text-primary transition-colors font-mono"
              >
                info@blackpointsec.com
              </a>
            </li>
            <li className="flex items-center gap-2 pt-2 border-t border-outline-variant mt-2">
              <span className="material-symbols-outlined text-[15px] text-primary">public</span>
              <a
                href="https://www.facebook.com/Blackpointsecirt?mibextid=ZbWKwL"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary transition-colors font-semibold text-primary"
              >
                {isAr ? "صفحتنا على فيسبوك" : "Official Facebook Page"}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-screen-2xl mx-auto border-t border-outline-variant mt-10 pt-6 flex flex-col md:flex-row justify-between items-center text-[11px] text-on-surface-variant gap-4">
        <span>
          © {new Date().getFullYear()} {t.companyName}. {t.allRightsReserved}
        </span>
        <div className="flex flex-wrap gap-6">
          <Link
            prefetch={false}
            href={`/${locale}/track`}
            className="hover:text-primary transition-colors"
          >
            {t.track}
          </Link>
          <Link
            prefetch={false}
            href={`/${locale}/pages/privacy-policy`}
            className="hover:text-primary transition-colors"
          >
            {isAr ? "سياسة الخصوصية" : "Privacy Policy"}
          </Link>
          <Link
            prefetch={false}
            href={`/${locale}/pages/terms-and-conditions`}
            className="hover:text-primary transition-colors"
          >
            {isAr ? "الشروط والأحكام" : "Terms & Conditions"}
          </Link>
          <Link
            prefetch={false}
            href={`/${locale}/about#contact`}
            className="hover:text-primary transition-colors"
          >
            {isAr ? "اتصل بنا" : "Contact Us"}
          </Link>
        </div>
      </div>
    </footer>
  );
}

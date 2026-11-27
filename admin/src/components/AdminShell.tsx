"use client";

import React, { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { getExplanationForPath } from "@/lib/explanations";
import { useLanguage } from "@/lib/LanguageContext";

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [showExplainModal, setShowExplainModal] = useState(false);
  const [adminName, setAdminName] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const { locale, setLocale, t } = useLanguage();

  useEffect(() => {
    setMounted(true);
    const token = localStorage.getItem("admin_token");
    if (token) {
      setAuthenticated(true);
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        setAdminName(payload.fullName || payload.email || "");
      } catch (e) {
        console.error("Failed to decode token", e);
      }
    } else if (pathname !== "/login") {
      router.push("/login");
    }
  }, [pathname, router]);

  useEffect(() => {
    setIsSidebarOpen(false);
  }, [pathname]);

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    setAuthenticated(false);
    router.push("/login");
  };

  const navLinks = [
    { label: t.dashboard, href: "/", icon: "dashboard" },
    { label: t.products, href: "/products", icon: "inventory_2" },
    { label: t.categories, href: "/categories", icon: "category" },
    { label: t.brands || (locale === "ar" ? "الماركات التجارية" : "Brands"), href: "/brands", icon: "branding_watermark" },
    { label: locale === "ar" ? "المشاريع وسابقة الأعمال" : "Projects Portfolio", href: "/projects", icon: "domain_verification" },
    { label: t.orders, href: "/orders", icon: "receipt_long" },
    { label: locale === "ar" ? "رسائل واستفسارات" : "Customer Inquiries", href: "/inquiries", icon: "mail" },
    { label: t.shipping, href: "/shipping", icon: "local_shipping" },
    { label: locale === "ar" ? "صفحة من نحن والتواصل" : "About Us & Contact", href: "/about", icon: "business" },
    { label: t.pages, href: "/pages", icon: "description" },
    { label: t.blog, href: "/blog", icon: "edit_note" },
    { label: locale === "ar" ? "تعديل الواجهة والمعرض" : "Homepage & Showroom", href: "/homepage", icon: "layers" },
    { label: locale === "ar" ? "جوجل سيرش والسيو" : "Google SEO Console", href: "/seo", icon: "travel_explore" },
    { label: t.redirects, href: "/redirects", icon: "alt_route" },
    { label: t.robots, href: "/robots", icon: "smart_toy" },
    { label: t.auditLogs, href: "/audit-logs", icon: "history" },
    { label: t.settings, href: "/settings", icon: "settings" }
  ];

  if (!mounted) {
    return <div className="min-h-full bg-surface"></div>;
  }

  // Login page layout (no sidebar or header)
  if (pathname === "/login") {
    return (
      <main className="min-h-screen w-full flex items-center justify-center p-6 bg-surface-container-low">
        {children}
      </main>
    );
  }

  // Redirecting loading state
  if (!authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface text-on-surface font-headline font-bold text-sm tracking-wide animate-pulse">
        {t.checkingCreds}
      </div>
    );
  }

  const isRtl = locale === "ar";

  // Main portal layout
  return (
    <div className="min-h-screen flex bg-surface text-on-surface font-body w-full overflow-x-hidden" dir={isRtl ? "rtl" : "ltr"}>
      {/* Sidebar Backdrop (Mobile/Tablet only) */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`
          fixed inset-y-0 z-50 flex flex-col w-64 bg-surface-container-high border-outline-variant transition-transform duration-300 ease-in-out flex-shrink-0
          lg:static lg:translate-x-0
          ${isRtl ? "border-l right-0" : "border-r left-0"}
          ${isSidebarOpen ? "translate-x-0" : isRtl ? "translate-x-full lg:translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        <div className="h-20 px-6 border-b border-outline-variant flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt={t.adminPortal}
              className="h-8 w-auto object-contain max-h-8"
            />
            <span className="font-headline font-bold text-sm uppercase tracking-wider text-on-surface">
              {t.adminPortal}
            </span>
          </div>
          {/* Close Sidebar button on mobile */}
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-secondary/40 text-on-surface-variant transition-colors cursor-pointer"
            aria-label="Close Navigation Sidebar"
          >
            <span className="material-symbols-outlined text-base">close</span>
          </button>
        </div>

        <nav className="flex-1 py-6 px-4 space-y-1.5 overflow-y-auto">
          {navLinks.map((link, idx) => {
            const isActive = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
            return (
              <Link
                key={idx}
                href={link.href}
                prefetch={false}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  isActive 
                    ? "text-primary bg-primary/10 font-bold" 
                    : "text-on-surface-variant hover:text-primary hover:bg-secondary/40"
                }`}
              >
                <span className="material-symbols-outlined text-sm">{link.icon}</span>
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Footer actions */}
        <div className="p-4 border-t border-outline-variant flex flex-col gap-2">
          <button
            onClick={handleLogout}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-semibold text-red-400 hover:bg-red-500/10 transition-colors w-full cursor-pointer ${locale === "ar" ? "text-right" : "text-left"}`}
          >
            <span className="material-symbols-outlined text-sm">logout</span>
            {t.logOut}
          </button>
          <div className="text-[10px] text-on-surface-variant px-4">
            {t.version}
          </div>
          <div className="text-[9px] text-on-surface-variant/70 px-4 pt-1 font-light italic border-t border-outline-variant/30 mt-0.5">
            {locale === "ar" ? "تم التطوير بواسطة محمود تامر" : "Made by Mahmoud Tamer"}
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-20 border-b border-outline-variant flex items-center justify-between px-4 md:px-8 bg-surface/50 backdrop-blur-md flex-shrink-0 gap-4">
          <div className="flex items-center gap-2 md:gap-3 min-w-0">
            {/* Sidebar toggle button for mobile */}
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="lg:hidden p-2 rounded-lg border border-outline-variant bg-surface-container-low/30 hover:border-primary text-on-surface cursor-pointer flex items-center justify-center flex-shrink-0"
              aria-label="Toggle Navigation Sidebar"
            >
              <span className="material-symbols-outlined text-base">menu</span>
            </button>
            <h1 className="text-xs sm:text-sm md:text-base font-semibold font-headline text-on-surface-variant truncate">
              {t.operationalManagement}
            </h1>
          </div>

          <div className="flex items-center gap-1.5 md:gap-4 flex-shrink-0">
            {/* Language Switcher Button */}
            <button
              onClick={() => setLocale(locale === "en" ? "ar" : "en")}
              className="flex items-center gap-1 px-2 py-1.5 md:px-3 rounded-lg border border-outline-variant bg-surface-container-low/30 hover:border-primary hover:text-primary text-xs font-semibold cursor-pointer transition-colors text-on-surface"
            >
              <span className="material-symbols-outlined text-xs">language</span>
              <span className="hidden sm:inline">{locale === "en" ? "العربية" : "English"}</span>
              <span className="sm:hidden">{locale === "en" ? "AR" : "EN"}</span>
            </button>
            
            <button
              onClick={() => setShowExplainModal(true)}
              className="flex items-center gap-1 px-2 py-1.5 md:px-3 rounded-lg border border-outline-variant bg-surface-container-low/30 hover:border-primary hover:text-primary text-xs font-semibold cursor-pointer transition-colors text-on-surface"
            >
              <span className="material-symbols-outlined text-sm">help_outline</span>
              <span className="hidden md:inline">{t.explainPage}</span>
            </button>

            {adminName && (
              <div className="hidden sm:flex items-center gap-1 px-2 py-1.5 md:px-3 rounded-lg border border-outline-variant bg-surface-container-low/30 text-xs font-semibold text-on-surface">
                <span className="material-symbols-outlined text-xs">person</span>
                <span className="truncate max-w-[80px] md:max-w-[150px]">{adminName}</span>
              </div>
            )}
            
            <div className={`hidden sm:flex items-center gap-2 ${locale === "ar" ? "border-r pr-2 md:pr-4" : "border-l pl-2 md:pl-4"} border-outline-variant/60`}>
              <span className="w-2 h-2 bg-green-500 rounded-full"></span>
              <span className="text-[10px] md:text-xs text-on-surface-variant">{t.apiOnline}</span>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-8">{children}</main>
      </div>

      {/* Explain Page Modal */}
      {showExplainModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-surface border border-outline-variant w-full max-w-2xl rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[85vh]">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-outline-variant flex justify-between items-center bg-surface-container-high/40 flex-shrink-0">
              <div className="flex items-center gap-2 text-primary">
                <span className="material-symbols-outlined text-lg">info</span>
                <h3 className="font-headline font-bold text-sm text-on-surface uppercase tracking-wider">
                  {t.pageGuideTitle}: {getExplanationForPath(pathname, locale).title}
                </h3>
              </div>
              <button
                onClick={() => setShowExplainModal(false)}
                className="text-on-surface-variant hover:text-on-surface cursor-pointer p-1 rounded-lg hover:bg-secondary/40 transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 text-xs text-on-surface-variant leading-relaxed">
              {/* Overview */}
              <div className="space-y-2">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-primary">{t.overviewLabel}</h4>
                <p className="text-sm font-light text-on-surface">{getExplanationForPath(pathname, locale).description}</p>
              </div>

              {/* Key Features */}
              <div className="space-y-4 pt-4 border-t border-outline-variant/60">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-primary">{t.keyElementsLabel}</h4>
                <div className="space-y-4">
                  {getExplanationForPath(pathname, locale).features.map((feature, idx) => (
                    <div key={idx} className="border border-outline-variant bg-surface-container-low/20 p-4 rounded-xl space-y-2.5">
                      <span className="font-semibold text-on-surface text-[12px] block border-b border-outline-variant pb-1.5">{feature.name}</span>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[10px] leading-relaxed">
                        <div>
                          <strong className="text-primary block mb-0.5 uppercase tracking-wider text-[8px]">{t.whatItIsLabel}</strong>
                          <span className="text-on-surface-variant font-light">{feature.what}</span>
                        </div>
                        <div>
                          <strong className="text-primary block mb-0.5 uppercase tracking-wider text-[8px]">{t.whyNeededLabel}</strong>
                          <span className="text-on-surface-variant font-light">{feature.why}</span>
                        </div>
                        <div>
                          <strong className="text-primary block mb-0.5 uppercase tracking-wider text-[8px]">{t.howToUseLabel}</strong>
                          <span className="text-on-surface-variant font-light">{feature.how}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Best Practices */}
              <div className="space-y-2.5 pt-4 border-t border-outline-variant/60">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-primary">{t.bestPracticesLabel}</h4>
                <ul className="space-y-2 list-none pl-0">
                  {getExplanationForPath(pathname, locale).bestPractices.map((bp, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-[11px] font-light">
                      <span className="material-symbols-outlined text-primary text-xs mt-0.5 flex-shrink-0">check_circle</span>
                      <span className="text-on-surface">{bp}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-outline-variant bg-surface-container-high/40 flex justify-end flex-shrink-0">
              <button
                onClick={() => setShowExplainModal(false)}
                className="bg-primary hover:bg-primary-hover text-on-primary text-xs font-semibold px-5 py-2.5 rounded-lg transition-colors cursor-pointer shadow-sm"
              >
                {t.gotItBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

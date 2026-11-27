"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams, useParams } from "next/navigation";
import { useCart } from "@/lib/CartContext";
import { getTranslation } from "@/lib/translations";
import { Product } from "@/lib/types";
import { API_BASE_URL, resolveStorefrontMediaUrl } from "@/lib/api";
import CartDrawer from "./CartDrawer";

interface HeaderProps {
  locale: string;
}

export default function Header({ locale: propLocale }: HeaderProps) {
  const routerParams = useParams();
  const locale = (routerParams?.locale as string) || propLocale || "en";

  const { cartCount } = useCart();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const t = getTranslation(locale);
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialSearch = searchParams?.get("search") || "";
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSearchQuery(searchParams?.get("search") || "");
  }, [searchParams]);

  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/${locale}/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
    } else {
      router.push(`/${locale}/products`);
    }
  };

  // Debounced search suggestion fetch
  useEffect(() => {
    if (searchQuery.trim().length === 0) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const delayDebounceFn = setTimeout(() => {
      setLoadingSuggestions(true);
      fetch(
        `${API_BASE_URL}/v1/products?search=${encodeURIComponent(
          searchQuery.trim()
        )}&locale=${locale}`
      )
        .then((res) => {
          if (!res.ok) throw new Error("Search suggestions failed");
          return res.json();
        })
        .then((body) => {
          const list = body.data ?? body;
          if (Array.isArray(list)) {
            setSuggestions(list);
            setShowSuggestions(true);
          }
        })
        .catch((err) => {
          console.error("Failed to fetch suggestions:", err);
        })
        .finally(() => {
          setLoadingSuggestions(false);
        });
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, locale]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const clickedInsideDesktop =
        searchRef.current && searchRef.current.contains(event.target as Node);
      const clickedInsideMobile =
        mobileSearchRef.current && mobileSearchRef.current.contains(event.target as Node);
      if (!clickedInsideDesktop && !clickedInsideMobile) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const getLanguageSwitchUrl = (newLocale: string) => {
    const segments = pathname.split("/");
    segments[1] = newLocale;
    return segments.join("/");
  };

  const navItems = [
    { href: `/${locale}`, label: t.home, exact: true },
    { href: `/${locale}/products`, label: t.products },
    { href: `/${locale}/solutions`, label: locale === "ar" ? "الحلول" : "Solutions" },
    { href: `/${locale}/brands`, label: locale === "ar" ? "الماركات" : "Brands" },
    { href: `/${locale}/projects`, label: locale === "ar" ? "المشاريع" : "Projects" },
    { href: `/${locale}/blog`, label: locale === "ar" ? "المدونة" : "Blog" },
    {
      href: `/${locale}/about`,
      label: locale === "ar" ? "من نحن" : "About Us",
      matchPaths: [`/${locale}/about`, `/${locale}/contact`],
    },
    { href: `/${locale}/track`, label: t.track },
  ];

  const isNavActive = (item: (typeof navItems)[number]) => {
    if (item.exact) return pathname === item.href;
    if (item.matchPaths) return item.matchPaths.some((p) => pathname.startsWith(p));
    return pathname.startsWith(item.href);
  };

  return (
    <>
      <header className="fixed top-0 w-full z-50 py-3 font-body bg-white/95 backdrop-blur-md border-b border-outline-variant shadow-xs">
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-14 gap-4 relative">
            {/* Logo Brand */}
            <Link href={`/${locale}`} className="flex items-center gap-3 group shrink-0">
              <img
                src="/logo.png"
                alt={t.companyName}
                className="h-10 w-auto object-contain"
              />
              <span className="font-display font-bold text-sm tracking-wider text-on-surface group-hover:text-primary transition-colors hidden sm:inline-block">
                BLACK POINT
              </span>
            </Link>

            {/* Nav Items (Desktop) */}
            <nav className="hidden xl:flex items-center gap-5">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={false}
                  className={`text-xs font-bold transition-colors ${
                    isNavActive(item)
                      ? "text-primary"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {/* Action buttons (Desktop & Mobile) */}
            <div className="flex items-center gap-2.5 sm:gap-3">
              {/* Search (Desktop) */}
              <div ref={searchRef} className="hidden lg:block relative w-52 xl:w-64">
                <form onSubmit={handleSearchSubmit} className="flex items-center relative w-full">
                  <input
                    id="header-search"
                    type="text"
                    placeholder={locale === "ar" ? "ابحث عن المنتجات..." : "Search products..."}
                    aria-label={locale === "ar" ? "ابحث عن المنتجات" : "Search products"}
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setShowSuggestions(true);
                    }}
                    onFocus={() => {
                      if (searchQuery.trim()) setShowSuggestions(true);
                    }}
                    className={`w-full bg-secondary border border-outline-variant rounded-full py-1.5 text-xs text-on-surface focus:border-primary focus:bg-white focus:outline-none transition-all placeholder:text-on-surface-variant/70 ${
                      locale === "ar" ? "pr-8 pl-4 text-right" : "pl-8 pr-4 text-left"
                    }`}
                  />
                  <span
                    className={`material-symbols-outlined absolute text-[16px] text-on-surface-variant pointer-events-none ${
                      locale === "ar" ? "right-3" : "left-3"
                    }`}
                  >
                    search
                  </span>
                </form>

                {/* Suggestions Dropdown (Desktop) */}
                {showSuggestions && searchQuery.trim() && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-outline-variant rounded-2xl shadow-xl z-50 overflow-hidden max-h-80 overflow-y-auto text-left rtl:text-right">
                    {loadingSuggestions ? (
                      <div className="p-4 text-center text-xs text-on-surface-variant">
                        {locale === "ar" ? "جاري البحث..." : "Searching..."}
                      </div>
                    ) : suggestions.length === 0 ? (
                      <div className="p-4 text-center text-xs text-on-surface-variant">
                        {locale === "ar" ? "لم يتم العثور على منتجات" : "No products found"}
                      </div>
                    ) : (
                      <div className="py-2 divide-y divide-outline-variant/60">
                        {suggestions.slice(0, 6).map((product) => {
                          const translation =
                            product.translations[locale as "en" | "ar"] ||
                            product.translations.en ||
                            {};
                          return (
                            <Link
                              key={product.id}
                              href={`/${locale}/products/${product.slug}`}
                              onClick={() => setShowSuggestions(false)}
                              className="flex items-center gap-3 px-4 py-2.5 hover:bg-secondary transition-colors cursor-pointer"
                            >
                              <div className="w-10 h-10 bg-secondary shrink-0 flex items-center justify-center p-1 rounded-lg border border-outline-variant">
                                {product.imageUrl ? (
                                  <img
                                    src={resolveStorefrontMediaUrl(product.imageUrl)}
                                    alt={translation.name}
                                    className="max-w-full max-h-full object-contain"
                                  />
                                ) : (
                                  <span className="text-[10px] font-bold text-primary">BP</span>
                                )}
                              </div>
                              <div className="flex-1 min-w-0 text-left rtl:text-right">
                                <p className="text-xs font-bold text-on-surface truncate">
                                  {translation.name}
                                </p>
                                <p className="text-[10px] text-primary font-mono font-semibold mt-0.5">
                                  {product.salePrice || product.price} {t.currency}
                                </p>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Search Toggle (Mobile/Tablet) */}
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                aria-label={
                  searchOpen
                    ? locale === "ar"
                      ? "إغلاق البحث"
                      : "Close search"
                    : locale === "ar"
                    ? "فتح البحث"
                    : "Open search"
                }
                aria-expanded={searchOpen}
                className="lg:hidden p-2 rounded-full border border-outline-variant bg-secondary text-on-surface hover:text-primary hover:border-primary/40 transition-all cursor-pointer flex items-center justify-center"
              >
                <span className="material-symbols-outlined">
                  {searchOpen ? "close" : "search"}
                </span>
              </button>

              {/* Language Switcher */}
              <div className="hidden sm:flex items-center border border-outline-variant rounded-full bg-secondary p-0.5 font-label">
                <Link
                  href={getLanguageSwitchUrl("ar")}
                  prefetch={false}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold transition-all ${
                    locale === "ar"
                      ? "bg-primary text-white shadow-xs"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  AR
                </Link>
                <Link
                  href={getLanguageSwitchUrl("en")}
                  prefetch={false}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold transition-all ${
                    locale === "en"
                      ? "bg-primary text-white shadow-xs"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  EN
                </Link>
              </div>

              {/* Cart Trigger */}
              <button
                onClick={() => setIsCartOpen(true)}
                aria-label={locale === "ar" ? "عربة التسوق" : "Shopping cart"}
                aria-expanded={isCartOpen}
                className="relative p-2 rounded-full border border-outline-variant bg-secondary text-on-surface hover:text-primary hover:border-primary/40 transition-all cursor-pointer flex items-center justify-center"
              >
                <span className="material-symbols-outlined">shopping_cart</span>
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-primary text-white rounded-full text-[10px] font-bold flex items-center justify-center shadow-sm">
                    {cartCount}
                  </span>
                )}
              </button>

              {/* Request a Quote CTA */}
              <Link
                href={`/${locale}/quote`}
                prefetch={false}
                className="hidden md:flex items-center bg-primary text-white px-4 py-2 rounded-full font-bold text-xs hover:bg-primary-hover transition-all shadow-xs"
              >
                {locale === "ar" ? "اطلب عرض سعر" : "Request a Quote"}
              </Link>

              {/* Burger Menu Button (Mobile/Tablet) */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label={
                  mobileMenuOpen
                    ? locale === "ar"
                      ? "إغلاق القائمة"
                      : "Close menu"
                    : locale === "ar"
                    ? "فتح القائمة"
                    : "Open menu"
                }
                aria-expanded={mobileMenuOpen}
                className="xl:hidden p-2 rounded-full border border-outline-variant bg-secondary text-on-surface hover:text-primary hover:border-primary/40 transition-all cursor-pointer flex items-center justify-center"
              >
                <span className="material-symbols-outlined">
                  {mobileMenuOpen ? "close" : "menu"}
                </span>
              </button>
            </div>
          </div>

          {/* Mobile Search Bar */}
          {searchOpen && (
            <div
              ref={mobileSearchRef}
              className="lg:hidden w-full bg-white border border-outline-variant rounded-2xl mt-3 px-4 py-3 shadow-lg relative z-50"
            >
              <form onSubmit={handleSearchSubmit} className="relative flex items-center w-full">
                <input
                  id="header-mobile-search"
                  type="text"
                  autoFocus
                  placeholder={locale === "ar" ? "ابحث عن المنتجات..." : "Search products..."}
                  aria-label={locale === "ar" ? "ابحث عن المنتجات" : "Search products"}
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowSuggestions(true);
                  }}
                  onFocus={() => {
                    if (searchQuery.trim()) setShowSuggestions(true);
                  }}
                  className={`w-full bg-secondary border border-outline-variant rounded-full py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none ${
                    locale === "ar" ? "pr-10 pl-16 text-right" : "pl-10 pr-16 text-left"
                  }`}
                />
                <span
                  className={`material-symbols-outlined absolute text-[18px] text-on-surface-variant pointer-events-none ${
                    locale === "ar" ? "right-3" : "left-3"
                  }`}
                >
                  search
                </span>
                <button
                  type="submit"
                  className={`absolute px-4 py-1.5 bg-primary text-white text-xs font-bold rounded-full ${
                    locale === "ar" ? "left-1.5" : "right-1.5"
                  }`}
                >
                  {locale === "ar" ? "بحث" : "Go"}
                </button>
              </form>
            </div>
          )}

          {/* Mobile Menu Drawer */}
          {mobileMenuOpen && (
            <div className="xl:hidden w-full bg-white border border-outline-variant rounded-2xl mt-3 px-6 py-5 shadow-xl space-y-5 max-h-[75vh] overflow-y-auto">
              <nav className="flex flex-col gap-3.5 font-bold text-sm">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`hover:text-primary transition-colors ${
                      isNavActive(item) ? "text-primary" : "text-on-surface"
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  href={`/${locale}/quote`}
                  className="mt-2 inline-flex justify-center items-center py-2.5 px-4 rounded-xl bg-primary text-white text-xs font-bold"
                >
                  {locale === "ar" ? "اطلب عرض سعر" : "Request a Quote"}
                </Link>
              </nav>

              <div className="border-t border-outline-variant pt-4 flex justify-between items-center">
                <span className="text-xs font-bold text-on-surface-variant">
                  {locale === "ar" ? "اللغة" : "Language"}
                </span>
                <div className="flex items-center border border-outline-variant rounded-full bg-secondary p-0.5 font-label">
                  <Link
                    href={getLanguageSwitchUrl("ar")}
                    className={`px-3 py-1 rounded-full text-[10px] font-bold transition-all ${
                      locale === "ar"
                        ? "bg-primary text-white"
                        : "text-on-surface-variant hover:text-on-surface"
                    }`}
                  >
                    AR
                  </Link>
                  <Link
                    href={getLanguageSwitchUrl("en")}
                    className={`px-3 py-1 rounded-full text-[10px] font-bold transition-all ${
                      locale === "en"
                        ? "bg-primary text-white"
                        : "text-on-surface-variant hover:text-on-surface"
                    }`}
                  >
                    EN
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </header>

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} locale={locale} />
    </>
  );
}

"use client";

import React, { useState } from "react";
import { useCart } from "@/lib/CartContext";
import { getTranslation } from "@/lib/translations";
import { Product } from "@/lib/types";
import { useRouter } from "next/navigation";

interface ProductActionsProps {
  product: Product;
  locale: string;
}

export default function ProductActions({ product, locale }: ProductActionsProps) {
  const { addToCart } = useCart();
  const t = getTranslation(locale);
  const router = useRouter();
  const isAr = locale === "ar";

  const [added, setAdded] = useState(false);
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteSubmitted, setQuoteSubmitted] = useState(false);
  const [quoteQuantity, setQuoteQuantity] = useState(1);

  const translation = product.translations[locale as "en" | "ar"] || product.translations.en;

  const handleAdd = () => {
    addToCart({
      id: product.id,
      name: translation.name,
      price: product.salePrice || product.price,
      imageUrl: product.imageUrl,
      slug: product.slug,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleBuyNow = () => {
    addToCart({
      id: product.id,
      name: translation.name,
      price: product.salePrice || product.price,
      imageUrl: product.imageUrl,
      slug: product.slug,
    });
    router.push(`/${locale}/checkout`);
  };

  const whatsappMessage = encodeURIComponent(
    isAr
      ? `مرحباً بلاك بوينت، أود الاستفسار عن المنتج: ${translation.name} (${
          product.sku ? `SKU: ${product.sku}` : product.slug
        })`
      : `Hello Black Point Security, I would like to inquire about: ${translation.name} (${
          product.sku ? `SKU: ${product.sku}` : product.slug
        })`
  );

  const handleQuoteSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setQuoteLoading(true);
    const formData = new FormData(e.currentTarget);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "quote",
          category: "Quote Request",
          name: formData.get("name"),
          companyName: formData.get("companyName"),
          phone: formData.get("phone"),
          email: formData.get("email"),
          productId: product.id,
          productName: translation.name,
          quantity: quoteQuantity,
          message: formData.get("message") || `Quote request for ${translation.name} (Qty: ${quoteQuantity})`,
        }),
      });
      if (res.ok) {
        setQuoteSubmitted(true);
      } else {
        alert(isAr ? "حدث خطأ أثناء إرسال الطلب." : "Failed to submit quote request.");
      }
    } catch {
      alert(isAr ? "تعذر الاتصال بالخادم." : "Network error submitting quote request.");
    } finally {
      setQuoteLoading(false);
    }
  };

  return (
    <div className="space-y-6 font-body">
      {/* Price section */}
      <div className="flex items-baseline gap-3 justify-start">
        {product.salePrice ? (
          <>
            <span className="text-3xl md:text-4xl font-black text-primary font-headline">
              {product.salePrice.toLocaleString()}
            </span>
            <span className="text-base text-on-surface-variant line-through font-mono">
              {product.price.toLocaleString()}
            </span>
            <span className="text-sm text-on-surface-variant font-bold">{t.currency}</span>
          </>
        ) : (
          <>
            <span className="text-3xl md:text-4xl font-black text-on-surface font-headline">
              {product.price.toLocaleString()}
            </span>
            <span className="text-sm text-on-surface-variant font-bold">{t.currency}</span>
          </>
        )}
      </div>

      {/* Primary Action Buttons */}
      <div className="flex flex-wrap gap-3 pt-2">
        <button
          type="button"
          onClick={handleBuyNow}
          className="flex-1 min-w-[160px] bg-primary text-white font-bold py-3.5 px-6 rounded-xl text-xs uppercase tracking-wider hover:bg-primary-hover transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <span className="material-symbols-outlined text-base">shopping_bag</span>
          <span>{isAr ? "اشترِ الآن" : "Buy Now"}</span>
        </button>

        <button
          type="button"
          onClick={handleAdd}
          title={t.addToCart}
          className={`px-5 py-3.5 rounded-xl font-bold text-xs transition-all cursor-pointer flex items-center justify-center gap-2 border ${
            added
              ? "bg-emerald-600 border-emerald-600 text-white"
              : "bg-white border-outline-variant text-on-surface hover:border-primary hover:text-primary"
          }`}
        >
          <span className="material-symbols-outlined text-base">
            {added ? "check" : "add_shopping_cart"}
          </span>
          <span>{added ? (isAr ? "تمت الإضافة" : "Added") : t.addToCart}</span>
        </button>
      </div>

      {/* B2B Quote & WhatsApp Inquiry Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => {
            setQuoteSubmitted(false);
            setShowQuoteModal(true);
          }}
          className="py-3 px-4 rounded-xl bg-secondary border border-outline-variant hover:border-primary text-on-surface hover:text-primary text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-base text-primary">request_quote</span>
          <span>{isAr ? "اطلب عرض سعر للمؤسسات" : "Request a Quote"}</span>
        </button>

        <a
          href={`https://wa.me/201202799880?text=${whatsappMessage}`}
          target="_blank"
          rel="noopener noreferrer"
          className="py-3 px-4 rounded-xl bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 text-emerald-700 text-xs font-bold flex items-center justify-center gap-2 transition-colors"
        >
          <span className="material-symbols-outlined text-base">chat</span>
          <span>{isAr ? "استفسر عبر واتساب" : "Inquire via WhatsApp"}</span>
        </a>
      </div>

      {/* Request a Quote Modal */}
      {showQuoteModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            className="bg-white border border-outline-variant rounded-3xl max-w-lg w-full p-6 md:p-8 shadow-xl space-y-5"
            dir={isAr ? "rtl" : "ltr"}
          >
            <div className="flex justify-between items-center border-b border-outline-variant pb-3">
              <div>
                <h3 className="text-base font-bold font-headline text-on-surface">
                  {isAr ? "طلب عرض سعر رسمي" : "Request a Product Quote"}
                </h3>
                <p className="text-xs text-primary font-semibold mt-0.5">{translation.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowQuoteModal(false)}
                className="text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {quoteSubmitted ? (
              <div className="py-8 text-center space-y-3">
                <span className="material-symbols-outlined text-4xl text-emerald-600">
                  check_circle
                </span>
                <h4 className="text-base font-bold text-on-surface">
                  {isAr ? "تم إرسال طلب عرض السعر!" : "Quote Request Submitted!"}
                </h4>
                <p className="text-xs text-on-surface-variant">
                  {isAr
                    ? "سيتواصل معك قسم مبيعات الشركات والمشاريع قريباً بعرض السعر الفني والمالي."
                    : "Our corporate sales team will contact you shortly with a formal quotation."}
                </p>
                <button
                  type="button"
                  onClick={() => setShowQuoteModal(false)}
                  className="mt-2 px-6 py-2.5 rounded-xl bg-primary text-white text-xs font-bold cursor-pointer"
                >
                  {isAr ? "إغلاق" : "Done"}
                </button>
              </div>
            ) : (
              <form onSubmit={handleQuoteSubmit} className="space-y-3.5 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-on-surface-variant uppercase mb-1">
                      {t.fullName} *
                    </label>
                    <input
                      name="name"
                      required
                      className="w-full bg-secondary border border-outline-variant rounded-xl px-3.5 py-2.5 text-on-surface focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-on-surface-variant uppercase mb-1">
                      {isAr ? "اسم الشركة / الجهة" : "Company Name"}
                    </label>
                    <input
                      name="companyName"
                      className="w-full bg-secondary border border-outline-variant rounded-xl px-3.5 py-2.5 text-on-surface focus:border-primary focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-on-surface-variant uppercase mb-1">
                      {t.phone} *
                    </label>
                    <input
                      name="phone"
                      required
                      dir="ltr"
                      className="w-full bg-secondary border border-outline-variant rounded-xl px-3.5 py-2.5 text-on-surface focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-on-surface-variant uppercase mb-1">
                      {isAr ? "الكمية المطلوبة" : "Quantity"} *
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={quoteQuantity}
                      onChange={(e) => setQuoteQuantity(Math.max(1, Number(e.target.value)))}
                      className="w-full bg-secondary border border-outline-variant rounded-xl px-3.5 py-2.5 text-on-surface focus:border-primary focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-on-surface-variant uppercase mb-1">
                    {isAr ? "البريد الإلكتروني" : "Email Address"}
                  </label>
                  <input
                    name="email"
                    type="email"
                    dir="ltr"
                    className="w-full bg-secondary border border-outline-variant rounded-xl px-3.5 py-2.5 text-on-surface focus:border-primary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-on-surface-variant uppercase mb-1">
                    {isAr ? "متطلبات التركيب أو ملاحظات إضافية" : "Project / Installation Notes"}
                  </label>
                  <textarea
                    name="message"
                    rows={3}
                    placeholder={
                      isAr
                        ? "اذكر ما إذا كنت ترغب في التوريد فقط أم التوريد والتركيب..."
                        : "Let us know if you need supply only or full installation & commissioning..."
                    }
                    className="w-full bg-secondary border border-outline-variant rounded-xl p-3.5 text-on-surface focus:border-primary focus:outline-none"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowQuoteModal(false)}
                    className="px-4 py-2.5 rounded-xl border border-outline-variant bg-secondary text-on-surface font-semibold cursor-pointer"
                  >
                    {isAr ? "إلغاء" : "Cancel"}
                  </button>
                  <button
                    type="submit"
                    disabled={quoteLoading}
                    className="px-6 py-2.5 rounded-xl bg-primary text-white font-bold hover:bg-primary-hover cursor-pointer"
                  >
                    {quoteLoading
                      ? isAr
                        ? "جاري الإرسال..."
                        : "Sending..."
                      : isAr
                      ? "إرسال طلب عرض السعر"
                      : "Submit Quote Request"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

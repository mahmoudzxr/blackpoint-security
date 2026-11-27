import React from "react";
import { notFound } from "next/navigation";
import AddToCartButton from "@/components/AddToCartButton";
import { FaqAccordion, ContactFormEmbed } from "@/components/InteractiveBlocks";
import Link from "next/link";
import { Metadata } from "next";
import { getTranslation } from "@/lib/translations";
import { API_BASE_URL, resolveStorefrontMediaUrl } from "@/lib/api";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

const TRUST_PAGE_FALLBACKS: Record<
  string,
  {
    en: { title: string; excerpt: string; sections: Array<{ heading: string; body: string }> };
    ar: { title: string; excerpt: string; sections: Array<{ heading: string; body: string }> };
  }
> = {
  "installation-services": {
    en: {
      title: "Professional Installation Services",
      excerpt:
        "End-to-end engineering survey, cabling, mounting, and commissioning for security and access control systems.",
      sections: [
        {
          heading: "Site Assessment & Engineering Design",
          body: "Our technical team evaluates site entry points, electrical readiness, and network topology before deploying hardware to ensure optimal coverage and reliability.",
        },
        {
          heading: "Commissioning & User Training",
          body: "Every installed barrier, biometric reader, turnstile, or surveillance system is tested under real operating conditions, followed by operational handover for your staff.",
        },
      ],
    },
    ar: {
      title: "خدمات التركيب والتشغيل الهندسي",
      excerpt: "معاينة فنية، وتمديد شبكات، وتركيب وبرمجة متكاملة لجميع الأنظمة الأمنية وأنظمة التحكم في الدخول.",
      sections: [
        {
          heading: "المعاينة الفنية والتصميم الهندسي",
          body: "يقوم فريقنا الفني بدراسة مداخل المنشأة والبنية التحتية للكهرباء والشبكات قبل التنفيذ لضمان أعلى كفاءة تشغيلية.",
        },
        {
          heading: "البرمجة والتسليم والتدريب",
          body: "يتم اختبار كافة البوابات وأجهزة البصمة وكاميرات المراقبة بعد التركيب مع تدريب فريق العمل لديكم على التشغيل والإدارة.",
        },
      ],
    },
  },
  "maintenance-services": {
    en: {
      title: "Maintenance & Technical Support",
      excerpt:
        "Preventive and corrective maintenance programs to keep your security infrastructure operating continuously.",
      sections: [
        {
          heading: "Preventive Inspection Visits",
          body: "Scheduled diagnostics for mechanical barriers, turnstiles, power supplies, NVR storage health, and biometric terminals.",
        },
        {
          heading: "Rapid Technical Assistance",
          body: "Dedicated technical support channels via phone (01036451684) and on-site field engineers for troubleshooting and spare parts replacement.",
        },
      ],
    },
    ar: {
      title: "خدمات الصيانة والدعم الفني",
      excerpt: "برامج صيانة وقائية ودورية لضمان استمرارية عمل الأنظمة الأمنية بكفاءة عالية.",
      sections: [
        {
          heading: "الصيانة الوقائية والفحص الدوري",
          body: "فحص دوري للبوابات الميكانيكية ووحدات الطاقة وأقراص التخزين وأجهزة الحضور والانصراف لتفادي الأعطال المفاجئة.",
        },
        {
          heading: "الدعم الفني السريع",
          body: "قنوات تواصل مباشرة للدعم الفني (01036451684) وزيارات ميدانية لإصلاح الأعطال وتوفير قطع الغيار الأصلية.",
        },
      ],
    },
  },
  "warranty-policy": {
    en: {
      title: "Warranty Policy",
      excerpt:
        "Clear warranty coverage on authentic hardware supplied by Black Point Security.",
      sections: [
        {
          heading: "Hardware Warranty Coverage",
          body: "Products supplied by Black Point Security include manufacturer and local warranty coverage against manufacturing defects as specified on each product page and invoice.",
        },
        {
          heading: "Warranty Claim Process",
          body: "To request warranty service, please provide your order number or invoice along with the product serial number to our technical support team.",
        },
      ],
    },
    ar: {
      title: "سياسة الضمان",
      excerpt: "تغطية ضمان واضحة ومعتمدة على جميع الأجهزة والمعدات الأصلية المقدمة من بلاك بوينت سيكيوريتي.",
      sections: [
        {
          heading: "نطاق تغطية الضمان",
          body: "تخضع المنتجات الموردة من بلاك بوينت سيكيوريتي لضمان ضد عيوب الصناعة وفق المدة المحددة في صفحة كل منتج وفي فاتورة الشراء.",
        },
        {
          heading: "إجراءات الاستفادة من الضمان",
          body: "لطلب خدمة الضمان، يرجى التواصل مع قسم الدعم الفني وتقديم رقم الطلب أو الفاتورة والرقم التسلسلي للجهاز.",
        },
      ],
    },
  },
  "shipping-policy": {
    en: {
      title: "Shipping & Delivery Policy",
      excerpt:
        "Reliable nationwide delivery across Cairo, Giza, Alexandria, and all Egyptian governorates.",
      sections: [
        {
          heading: "Delivery Coverage & Dispatch",
          body: "Orders are confirmed via our operations team and dispatched to your address across Egypt. Heavy gate automation and barrier equipment are coordinated with specialized transport.",
        },
        {
          heading: "Order Tracking",
          body: "Every online order receives a unique tracking number so you can monitor confirmation, preparation, and delivery status online.",
        },
      ],
    },
    ar: {
      title: "سياسة الشحن والتوصيل",
      excerpt: "شحن وتوصيل موثوق للقاهرة الكبرى والإسكندرية وجميع محافظات الجمهورية.",
      sections: [
        {
          heading: "نطاق التوصيل والتجهيز",
          body: "يتم تأكيد الطلبات عبر فريق العمليات وشحنها إلى عنوانك في جميع أنحاء مصر، مع تنسيق خاص لشحن البوابات والمعدات الثقيلة.",
        },
        {
          heading: "تتبع الشحنات",
          body: "يحصل كل طلب إلكتروني على رقم تتبع خاص لمتابعة حالة التأكيد والتجهيز والتوصيل خطوة بخطوة.",
        },
      ],
    },
  },
  "returns-and-refunds": {
    en: {
      title: "Returns & Refunds Policy",
      excerpt:
        "Transparent return and exchange guidelines in accordance with Egyptian consumer protection standards.",
      sections: [
        {
          heading: "Return Eligibility",
          body: "Unused products in their original sealed packaging with all accessories and documentation may be eligible for return or exchange within the statutory period.",
        },
        {
          heading: "Inspection & Refund Processing",
          body: "Once returned hardware is inspected by our technical warehouse team, approved refunds or exchanges are processed promptly.",
        },
      ],
    },
    ar: {
      title: "سياسة الاستبدال والاسترجاع",
      excerpt: "إجراءات واضحة للاستبدال والاسترجاع وفق معايير حماية المستهلك في مصر.",
      sections: [
        {
          heading: "شروط الاسترجاع والاستبدال",
          body: "يمكن طلب استبدال أو استرجاع المنتجات غير المستخدمة في عبوتها الأصلية وبكامل ملحقاتها خلال الفترة القانونية المقررة.",
        },
        {
          heading: "الفحص الفني واسترداد القيمة",
          body: "بعد فحص المنتج من قبل القسم الفني للتأكد من سلامته، يتم إتمام إجراءات الاستبدال أو رد القيمة المالية.",
        },
      ],
    },
  },
  "privacy-policy": {
    en: {
      title: "Privacy Policy",
      excerpt:
        "How Black Point Security collects, uses, and protects your contact and order information.",
      sections: [
        {
          heading: "Information We Collect",
          body: "We collect only the contact, shipping, and project details you provide when placing an order, requesting a quote, or submitting a consultation form.",
        },
        {
          heading: "Data Protection",
          body: "Your personal and business contact information is used strictly to fulfill orders, provide technical support, and deliver requested quotations. We never sell customer data to third parties.",
        },
      ],
    },
    ar: {
      title: "سياسة الخصوصية",
      excerpt: "كيف تقوم بلاك بوينت سيكيوريتي بحماية بيانات العملاء وطلبات الشراء وعروض الأسعار.",
      sections: [
        {
          heading: "البيانات التي نجمعها",
          body: "نجمع فقط بيانات التواصل والشحن وتفاصيل المشروع التي تقدمها عند إتمام طلب شراء أو طلب عرض سعر أو استشارة فنية.",
        },
        {
          heading: "حماية وسرية البيانات",
          body: "تُستخدم بياناتك حصرياً لتنفيذ الطلبات وتقديم الدعم الفني وإصدار عروض الأسعار، ولا تتم مشاركتها مع أي أطراف خارجية لأغراض تسويقية.",
        },
      ],
    },
  },
  "terms-and-conditions": {
    en: {
      title: "Terms & Conditions",
      excerpt:
        "General commercial terms governing the use of the Black Point Security website and catalog.",
      sections: [
        {
          heading: "Catalog & Quotations",
          body: "Product specifications, availability, and pricing displayed on the platform are subject to confirmation upon order or formal quotation issuance.",
        },
        {
          heading: "Proper Use of Security Equipment",
          body: "All security, surveillance, and access control equipment must be installed and operated in compliance with applicable Egyptian laws and regulations.",
        },
      ],
    },
    ar: {
      title: "الشروط والأحكام",
      excerpt: "الشروط التجارية العامة المنظمة لاستخدام موقع وكتالوج بلاك بوينت سيكيوريتي.",
      sections: [
        {
          heading: "الكتالوج وعروض الأسعار",
          body: "تخضع المواصفات الفنية وتوافر المخزون والأسعار المعروضة للتأكيد النهائي عند إصدار الطلب أو عرض السعر الرسمي.",
        },
        {
          heading: "الاستخدام النظامي للأجهزة الأمنية",
          body: "يلتزم العميل بتركيب وتشغيل أنظمة المراقبة والتحكم بالدخول بما يتوافق مع القوانين واللوائح المعمول بها في جمهورية مصر العربية.",
        },
      ],
    },
  },
  faq: {
    en: {
      title: "Frequently Asked Questions (FAQ)",
      excerpt:
        "Answers to common questions about ordering, installation, warranties, and project quotations.",
      sections: [
        {
          heading: "Do you provide installation as well as hardware supply?",
          body: "Yes. Black Point Security provides both direct equipment supply and complete turnkey installation and commissioning across Egypt.",
        },
        {
          heading: "How can I request a corporate or bulk quotation?",
          body: "You can use our Request a Quote page or contact our sales engineering desk directly at 01036450491 / info@blackpointsec.com.",
        },
        {
          heading: "How do I track my online order?",
          body: "Use the Track Order page in the navigation bar and enter the 6-digit tracking code provided upon checkout.",
        },
      ],
    },
    ar: {
      title: "الأسئلة الشائعة",
      excerpt: "إجابات وافية حول الشراء، والتركيب، والضمان، وطلبات عروض الأسعار للمشروعات.",
      sections: [
        {
          heading: "هل توفرون خدمة التركيب إلى جانب توريد الأجهزة؟",
          body: "نعم، توفر بلاك بوينت سيكيوريتي توريد المعدات وكذلك خدمات التركيب والبرمجة والتشغيل المتكامل في مختلف أنحاء مصر.",
        },
        {
          heading: "كيف يمكنني طلب عرض سعر لشركة أو مشروع؟",
          body: "يمكنك تعبئة نموذج طلب عرض سعر عبر الموقع أو التواصل مباشرة مع قسم المبيعات والمشروعات على الرقم 01036450491 أو البريد info@blackpointsec.com.",
        },
        {
          heading: "كيف يمكنني تتبع حالة طلبي؟",
          body: "من خلال صفحة تتبع الطلبات في القائمة العلوية وإدخال كود التتبع المكون من 6 أرقام.",
        },
      ],
    },
  },
};

async function getPageData(slug: string) {
  try {
    const res = await fetch(`${API_BASE_URL}/v1/pages/${slug}`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    const body = await res.json();
    return body.data ?? body;
  } catch (err) {
    console.error("Error fetching page data:", err);
    return null;
  }
}

async function getSeoData(pageId: string, locale: string) {
  try {
    const res = await fetch(`${API_BASE_URL}/v1/seo/page/${pageId}?locale=${locale}`, {
      next: { revalidate: 60 },
    });
    if (res.ok) {
      const body = await res.json();
      return body.data ?? body;
    }
  } catch (e) {
    console.error("Error fetching SEO details:", e);
  }
  return null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, locale } = await params;
  const page = await getPageData(slug);
  if (!page) {
    const fallback = TRUST_PAGE_FALLBACKS[slug];
    if (fallback) {
      const content = locale === "ar" ? fallback.ar : fallback.en;
      return {
        title: `${content.title} | Black Point Security`,
        description: content.excerpt,
      };
    }
    return { title: "Page Not Found | Black Point Security" };
  }

  const seo = await getSeoData(page.id, locale);
  const trans = page.translations?.find((t: any) => t.locale === locale) || page.translations?.[0];

  return {
    title: seo?.metaTitle || `${trans?.title || "Page"} | Black Point Security`,
    description: seo?.metaDescription || trans?.excerpt || "Black Point Security Solutions",
    alternates: {
      canonical: seo?.canonicalUrl || undefined,
    },
    openGraph: {
      title: seo?.ogTitle || seo?.metaTitle || trans?.title,
      description: seo?.ogDescription || seo?.metaDescription || trans?.excerpt,
      type: "website",
    },
    robots: seo?.robots || "index, follow",
  };
}

async function fetchGridProducts(categorySlug?: string, limit: number = 4) {
  try {
    let url = `${API_BASE_URL}/v1/products`;
    if (categorySlug) {
      url += `?category=${categorySlug}`;
    }
    const res = await fetch(url, { next: { revalidate: 60 } });
    if (res.ok) {
      const body = await res.json();
      const list = body.data ?? [];
      return list.slice(0, limit);
    }
  } catch (e) {
    console.error("Failed to fetch products for page grid:", e);
  }
  return [];
}

export default async function CustomPage({ params }: Props) {
  const { locale, slug } = await params;
  const isRtl = locale === "ar";
  const page = await getPageData(slug);

  if (!page) {
    const fallback = TRUST_PAGE_FALLBACKS[slug];
    if (!fallback) {
      notFound();
    }
    const content = isRtl ? fallback.ar : fallback.en;
    return (
      <div className="bg-[#F5F7FA] min-h-screen pb-20">
        <section className="bg-white border-b border-[#E2E8F0] py-14 px-6">
          <div className="max-w-4xl mx-auto">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F0F9FF] text-[#0284C7] border border-[#BAE6FD] text-xs font-bold uppercase tracking-wider mb-3">
              Black Point Security
            </span>
            <h1 className="text-3xl md:text-5xl font-extrabold text-[#172033] font-headline">
              {content.title}
            </h1>
            <p className="text-base text-[#64748B] mt-3 leading-relaxed">{content.excerpt}</p>
          </div>
        </section>

        <main className="max-w-4xl mx-auto px-6 pt-10 space-y-6">
          {content.sections.map((sec, idx) => (
            <div
              key={idx}
              className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 shadow-xs space-y-2"
            >
              <h2 className="text-xl font-extrabold text-[#172033] font-headline">{sec.heading}</h2>
              <p className="text-sm text-[#475569] leading-relaxed">{sec.body}</p>
            </div>
          ))}

          <div className="bg-[#F0F9FF] border border-[#BAE6FD] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-extrabold text-[#172033] font-headline">
                {isRtl ? "هل لديك استفسار إضافي؟" : "Need Further Assistance?"}
              </h3>
              <p className="text-xs text-[#475569] mt-1">
                {isRtl
                  ? "تواصل مع فريق بلاك بوينت سيكيوريتي عبر صفحة من نحن أو اطلب عرض سعر مباشر."
                  : "Contact our team directly or submit a custom quote request."}
              </p>
            </div>
            <div className="flex gap-3">
              <Link
                href={`/${locale}/about#contact`}
                className="px-4 py-2.5 rounded-xl bg-[#0284C7] text-white text-xs font-bold"
              >
                {isRtl ? "تواصل معنا" : "Contact Us"}
              </Link>
              <Link
                href={`/${locale}/quote`}
                className="px-4 py-2.5 rounded-xl bg-white border border-[#E2E8F0] text-[#172033] text-xs font-bold"
              >
                {isRtl ? "طلب عرض سعر" : "Request a Quote"}
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const t = getTranslation(locale);
  const seo = await getSeoData(page.id, locale);
  const trans = page.translations?.find((t: any) => t.locale === locale) || page.translations?.[0];
  const localizedBlocks = page.blocks?.filter((b: any) => b.locale === locale) || [];

  return (
    <div className="bg-[#F5F7FA] min-h-screen pb-20">
      <section className="bg-white border-b border-[#E2E8F0] py-14 px-6">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-[#172033] font-headline">
            {trans?.title}
          </h1>
          {trans?.excerpt && (
            <p className="text-base text-[#64748B] mt-4 leading-relaxed">{trans?.excerpt}</p>
          )}
        </div>
      </section>

      <main className="w-full max-w-4xl mx-auto px-6 pt-10">
        <div className="bg-white border border-[#E2E8F0] rounded-3xl p-6 sm:p-10 shadow-xs space-y-10">
          {localizedBlocks.map(async (block: any, idx: number) => {
            const data = block.data || {};

            switch (block.blockType) {
              case "heading": {
                const Level = `h${data.level || 2}` as "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
                const sizeClass =
                  data.level === 1
                    ? "text-3xl font-extrabold"
                    : data.level === 2
                    ? "text-2xl font-bold"
                    : data.level === 3
                    ? "text-xl font-bold"
                    : "text-lg font-semibold";
                return (
                  <div key={idx} className="my-4">
                    <Level className={`${sizeClass} font-headline text-[#172033]`}>
                      {data.text}
                    </Level>
                  </div>
                );
              }

              case "rich_text":
                return (
                  <div
                    key={idx}
                    className="prose prose-slate max-w-none text-[#334155] leading-relaxed my-4"
                    dangerouslySetInnerHTML={{ __html: data.html || "" }}
                  />
                );

              case "image": {
                const imgUrl = resolveStorefrontMediaUrl(data.imageUrl);
                if (!imgUrl) return null;
                return (
                  <figure
                    key={idx}
                    className="my-6 rounded-2xl overflow-hidden border border-[#E2E8F0] bg-[#F8FAFC]"
                  >
                    <img
                      src={imgUrl}
                      alt={data.alt || "CMS Image"}
                      className="w-full h-auto max-h-[500px] object-contain bg-white"
                    />
                    {data.caption && (
                      <figcaption className="text-center text-xs text-[#64748B] py-2.5 px-4 border-t border-[#E2E8F0]">
                        {data.caption}
                      </figcaption>
                    )}
                  </figure>
                );
              }

              case "product_grid": {
                const gridProducts = await fetchGridProducts(data.categoryId, data.limit || 4);
                return (
                  <div key={idx} className="my-8 space-y-6">
                    {data.title && (
                      <h3 className="text-lg font-bold font-headline text-[#172033]">
                        {data.title}
                      </h3>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                      {gridProducts.map((p: any) => {
                        const pTrans = p.translations?.[locale] || p.translations?.en || {};
                        const pImg = resolveStorefrontMediaUrl(p.imageUrl);
                        return (
                          <div
                            key={p.id}
                            className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden flex flex-col justify-between p-4 hover:border-[#0284C7] transition-all group"
                          >
                            <Link href={`/${locale}/products/${p.slug}`}>
                              <div className="relative aspect-square w-full rounded-lg overflow-hidden bg-[#F8FAFC] mb-3">
                                {pImg ? (
                                  <img
                                    src={pImg}
                                    alt={pTrans.name || "Product"}
                                    className="w-full h-full object-contain p-2 group-hover:scale-105 transition-transform duration-300"
                                  />
                                ) : null}
                              </div>
                              <h4 className="font-bold text-xs text-[#172033] group-hover:text-[#0284C7] transition-colors line-clamp-1">
                                {pTrans.name}
                              </h4>
                              <p className="text-[11px] text-[#64748B] line-clamp-2 mt-1 leading-relaxed">
                                {pTrans.description}
                              </p>
                            </Link>
                            <div className="mt-4 flex items-center justify-between border-t border-[#E2E8F0] pt-3">
                              <span className="text-xs font-bold font-mono text-[#0284C7]">
                                {(p.salePrice || p.price) / 100} {t.currency}
                              </span>
                              <AddToCartButton product={p} locale={locale} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              }

              case "faq":
                return <FaqAccordion key={idx} items={data.items || []} />;

              case "contact_form_embed":
                return <ContactFormEmbed key={idx} title={data.title} formId={data.formId} />;

              default:
                return null;
            }
          })}
        </div>
      </main>

      {seo?.schemaJson && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html:
              typeof seo.schemaJson === "string"
                ? seo.schemaJson
                : JSON.stringify(seo.schemaJson),
          }}
        />
      )}
    </div>
  );
}

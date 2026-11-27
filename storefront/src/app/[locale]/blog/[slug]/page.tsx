import React from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Metadata } from "next";
import { API_BASE_URL, resolveStorefrontMediaUrl } from "@/lib/api";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

async function getPostData(slug: string) {
  try {
    const res = await fetch(`${API_BASE_URL}/v1/blog/posts/${slug}`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    const body = await res.json();
    return body.data ?? body;
  } catch (err) {
    console.error("Error fetching post data:", err);
    return null;
  }
}

async function getRelatedPosts(currentSlug: string) {
  try {
    const res = await fetch(`${API_BASE_URL}/v1/blog/posts`, { next: { revalidate: 60 } });
    if (res.ok) {
      const body = await res.json();
      const list = body.data ?? body ?? [];
      return list.filter((p: any) => p.slug !== currentSlug).slice(0, 3);
    }
  } catch (e) {
    console.error("Error fetching related posts:", e);
  }
  return [];
}

async function getSeoData(postId: string, locale: string) {
  try {
    const res = await fetch(`${API_BASE_URL}/v1/seo/blog_post/${postId}?locale=${locale}`, {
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

function estimateReadingTime(trans: any): number {
  if (!trans) return 3;
  let text = `${trans.title || ""} ${trans.excerpt || ""} `;
  if (Array.isArray(trans.bodyBlocks)) {
    for (const block of trans.bodyBlocks) {
      const d = block?.data || {};
      if (d.text) text += `${d.text} `;
      if (d.html) text += `${String(d.html).replace(/<[^>]+>/g, " ")} `;
      if (d.title) text += `${d.title} `;
      if (d.description) text += `${d.description} `;
      if (d.quote) text += `${d.quote} `;
      if (Array.isArray(d.points)) text += `${d.points.join(" ")} `;
      if (Array.isArray(d.items)) {
        text += d.items.map((i: any) => `${i.question || ""} ${i.answer || ""}`).join(" ");
      }
    }
  }
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.ceil(words / 180));
}

function extractYouTubeEmbedUrl(url: string): string | null {
  if (!url) return null;
  try {
    if (url.includes("youtube.com/embed/")) return url;
    const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{6,})/);
    if (ytMatch && ytMatch[1]) {
      return `https://www.youtube.com/embed/${ytMatch[1]}`;
    }
  } catch {
    return null;
  }
  return null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, locale } = await params;
  const post = await getPostData(slug);
  if (!post) {
    return { title: "Article Not Found | Black Point Security" };
  }

  const seo = await getSeoData(post.id, locale);
  const trans = post.translations?.find((t: any) => t.locale === locale) || post.translations?.[0];
  const coverUrl = resolveStorefrontMediaUrl(post.featuredImageId);
  const keywords = Array.isArray(seo?.focusKeywords)
    ? seo.focusKeywords
    : seo?.focusKeyword
      ? seo.focusKeyword.split(",").map((k: string) => k.trim())
      : undefined;

  return {
    title: seo?.metaTitle || `${trans?.title || "Article"} | Black Point Security`,
    description: seo?.metaDescription || trans?.excerpt || "Security technology analysis by Black Point Security",
    keywords,
    alternates: {
      canonical: seo?.canonicalUrl || `/${locale}/blog/${slug}`,
      languages: {
        "en-US": `/en/blog/${slug}`,
        "ar-EG": `/ar/blog/${slug}`,
      },
    },
    openGraph: {
      title: seo?.ogTitle || seo?.metaTitle || trans?.title,
      description: seo?.ogDescription || seo?.metaDescription || trans?.excerpt,
      type: "article",
      images: coverUrl ? [{ url: coverUrl }] : undefined,
    },
    robots: seo?.robots || "index, follow",
  };
}

export default async function BlogPostReaderPage({ params }: Props) {
  const { locale, slug } = await params;
  const isRtl = locale === "ar";
  const post = await getPostData(slug);

  if (!post) {
    notFound();
  }

  const [seo, relatedPosts] = await Promise.all([
    getSeoData(post.id, locale),
    getRelatedPosts(slug),
  ]);

  const trans = post.translations?.find((t: any) => t.locale === locale) || post.translations?.[0];
  const bodyBlocks = trans?.bodyBlocks || [];
  const featuredImageUrl = resolveStorefrontMediaUrl(post.featuredImageId);
  const readingMinutes = estimateReadingTime(trans);

  // Extract headings for Table of Contents
  const tocItems = bodyBlocks
    .map((block: any, idx: number) => {
      if (block.blockType === "heading" && block.data?.text) {
        return {
          id: `section-${idx}`,
          text: block.data.text,
          level: block.data.level || 2,
        };
      }
      return null;
    })
    .filter(Boolean) as Array<{ id: string; text: string; level: number }>;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://blackpointsec.com";
  const articleUrl = `${siteUrl}/${locale}/blog/${post.slug}`;

  // Collect all FAQ items across all FAQ blocks for Google FAQPage Rich Snippet Schema
  const allFaqItems = bodyBlocks
    .filter((b: any) => b.blockType === "faq" && Array.isArray(b.data?.items))
    .flatMap((b: any) => b.data.items)
    .filter((item: any) => item?.question && item?.answer);

  const faqSchema =
    allFaqItems.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: allFaqItems.map((item: any) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: item.answer,
            },
          })),
        }
      : null;

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: isRtl ? "الرئيسية" : "Home",
        item: `${siteUrl}/${locale}`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: isRtl ? "المدونة" : "Blog",
        item: `${siteUrl}/${locale}/blog`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: trans?.title || post.slug,
        item: articleUrl,
      },
    ],
  };

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: trans?.title,
    description: trans?.excerpt || seo?.metaDescription,
    image: featuredImageUrl ? [featuredImageUrl] : undefined,
    datePublished: post.createdAt,
    dateModified: post.updatedAt || post.createdAt,
    author: {
      "@type": "Organization",
      name: "Black Point Security",
      url: siteUrl,
    },
    publisher: {
      "@type": "Organization",
      name: "Black Point Security",
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}/logo.png`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": articleUrl,
    },
  };

  return (
    <div className="bg-[#F5F7FA] min-h-screen pb-20" dir={isRtl ? "rtl" : "ltr"}>
      {/* Breadcrumb Bar */}
      <div className="bg-white border-b border-[#E2E8F0] pt-28 pb-4 px-6">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
          <Link href={`/${locale}`} className="hover:text-[#0284C7]">
            {isRtl ? "الرئيسية" : "Home"}
          </Link>
          <span>/</span>
          <Link href={`/${locale}/blog`} className="hover:text-[#0284C7]">
            {isRtl ? "المدونة" : "Blog"}
          </Link>
          {post.category && (
            <>
              <span>/</span>
              <Link
                href={`/${locale}/blog?category=${post.category.slug}`}
                className="hover:text-[#0284C7]"
              >
                {post.category.name}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="text-[#172033] font-semibold truncate max-w-xs">
            {trans?.title}
          </span>
        </div>
      </div>

      <main className="w-full max-w-4xl mx-auto px-6 pt-10">
        <article className="bg-white border border-[#E2E8F0] rounded-3xl p-6 sm:p-10 md:p-12 shadow-xs space-y-8">
          {/* Category, Date & Reading Time */}
          <div className="flex flex-wrap items-center gap-4 text-xs text-[#64748B]">
            {post.category && (
              <Link
                href={`/${locale}/blog?category=${post.category.slug}`}
                className="bg-[#F0F9FF] text-[#0284C7] px-3.5 py-1 rounded-full font-bold uppercase border border-[#BAE6FD]"
              >
                {post.category.name}
              </Link>
            )}
            <span className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[15px]">calendar_today</span>
              {new Date(post.createdAt).toLocaleDateString(locale, {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[15px]">schedule</span>
              {readingMinutes} {isRtl ? "دقائق قراءة" : "min read"}
            </span>
          </div>

          {/* Headline */}
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-[#172033] font-headline leading-tight">
            {trans?.title}
          </h1>

          {/* Excerpt Summary */}
          {trans?.excerpt && (
            <p className="text-base md:text-lg text-[#475569] leading-relaxed border-l-4 rtl:border-l-0 rtl:border-r-4 border-[#0284C7] pl-5 rtl:pl-4 rtl:pr-5 py-2 bg-[#F8FAFC] rounded-r-xl rtl:rounded-r-none rtl:rounded-l-xl pr-4">
              {trans.excerpt}
            </p>
          )}

          {/* Featured Image Banner */}
          {featuredImageUrl && (
            <div className="rounded-2xl overflow-hidden border border-[#E2E8F0] bg-[#F5F7FA]">
              <img
                src={featuredImageUrl}
                alt={trans?.title || "Featured Image"}
                className="w-full h-auto max-h-[480px] object-cover"
              />
            </div>
          )}

          {/* Table of Contents (shown when 2+ headings exist) */}
          {tocItems.length >= 2 && (
            <nav className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-6 space-y-3">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#172033]">
                <span className="material-symbols-outlined text-[#0284C7] text-[18px]">toc</span>
                {isRtl ? "محتويات المقال" : "Table of Contents"}
              </div>
              <ul className="space-y-2 text-sm">
                {tocItems.map((item) => (
                  <li key={item.id} className={item.level === 3 ? "ps-4" : ""}>
                    <a
                      href={`#${item.id}`}
                      className="text-[#475569] hover:text-[#0284C7] transition-colors flex items-center gap-2"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#0284C7]"></span>
                      {item.text}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          {/* Body Content Blocks */}
          <div className="space-y-6 pt-2">
            {bodyBlocks.map((block: any, idx: number) => {
              const data = block.data || {};
              switch (block.blockType) {
                case "heading": {
                  const Level = `h${data.level || 2}` as "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
                  const sizeClass =
                    data.level === 2
                      ? "text-2xl font-bold mt-8 mb-3"
                      : data.level === 3
                        ? "text-xl font-bold mt-6 mb-2"
                        : "text-lg font-semibold mt-4 mb-2";
                  return (
                    <div key={idx} id={`section-${idx}`} className="scroll-mt-24">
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
                      className="prose prose-slate max-w-none text-[#334155] leading-relaxed my-4 [&_a]:text-[#0284C7] [&_a]:font-semibold [&_a]:underline hover:[&_a]:text-[#0369A1] [&_ul]:list-disc [&_ul]:ps-5 [&_ul]:space-y-1.5"
                      dangerouslySetInnerHTML={{ __html: data.html || "" }}
                    />
                  );

                case "image": {
                  const inlineUrl = resolveStorefrontMediaUrl(data.imageUrl);
                  if (!inlineUrl) return null;
                  const isFullWidth = data.width === "full";
                  return (
                    <figure
                      key={idx}
                      className={`my-8 rounded-2xl overflow-hidden border border-[#E2E8F0] bg-[#F8FAFC] ${isFullWidth ? "w-full" : "max-w-2xl mx-auto"
                        }`}
                    >
                      <img
                        src={inlineUrl}
                        alt={data.alt || trans?.title || "Article Image"}
                        className="w-full h-auto max-h-[480px] object-contain bg-white"
                      />
                      {data.caption && (
                        <figcaption className="text-center text-xs text-[#64748B] py-3 px-4 border-t border-[#E2E8F0] bg-[#F8FAFC]">
                          {data.caption}
                        </figcaption>
                      )}
                    </figure>
                  );
                }

                case "link_card": {
                  const href = data.url || "#";
                  const relParts: string[] = [];
                  if (data.openInNewTab) relParts.push("noopener", "noreferrer");
                  if (data.relFollow === "nofollow") relParts.push("nofollow");
                  if (data.relFollow === "sponsored") relParts.push("sponsored");
                  return (
                    <div
                      key={idx}
                      className="my-6 p-6 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-2xs"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-[#0284C7] text-xs font-bold uppercase tracking-wider">
                          <span className="material-symbols-outlined text-base">link</span>
                          <span>{isRtl ? "رابط موصى به" : "Recommended Resource"}</span>
                        </div>
                        <h4 className="text-base font-extrabold text-[#172033] font-headline">
                          {data.title}
                        </h4>
                        {data.description && (
                          <p className="text-xs text-[#475569] leading-relaxed">
                            {data.description}
                          </p>
                        )}
                      </div>
                      <a
                        href={href}
                        target={data.openInNewTab ? "_blank" : undefined}
                        rel={relParts.length > 0 ? relParts.join(" ") : undefined}
                        className="px-5 py-3 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors shadow-2xs"
                      >
                        <span>{data.buttonText || (isRtl ? "فتح الرابط" : "Visit Link")}</span>
                        <span className="material-symbols-outlined text-sm">
                          {data.openInNewTab
                            ? "open_in_new"
                            : isRtl
                            ? "arrow_back"
                            : "arrow_forward"}
                        </span>
                      </a>
                    </div>
                  );
                }

                case "social_links": {
                  const links = Array.isArray(data.links) ? data.links : [];
                  if (links.length === 0) return null;
                  const platformBadgeColor: Record<string, string> = {
                    facebook: "bg-[#1877F2]/10 text-[#1877F2] border-[#1877F2]/20 hover:bg-[#1877F2] hover:text-white",
                    linkedin: "bg-[#0A66C2]/10 text-[#0A66C2] border-[#0A66C2]/20 hover:bg-[#0A66C2] hover:text-white",
                    whatsapp: "bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/20 hover:bg-[#16A34A] hover:text-white",
                    youtube: "bg-[#FF0000]/10 text-[#FF0000] border-[#FF0000]/20 hover:bg-[#FF0000] hover:text-white",
                    instagram: "bg-[#E1306C]/10 text-[#E1306C] border-[#E1306C]/20 hover:bg-[#E1306C] hover:text-white",
                    tiktok: "bg-[#172033]/10 text-[#172033] border-[#172033]/20 hover:bg-[#172033] hover:text-white",
                    x: "bg-[#172033]/10 text-[#172033] border-[#172033]/20 hover:bg-[#172033] hover:text-white",
                    telegram: "bg-[#0088cc]/10 text-[#0088cc] border-[#0088cc]/20 hover:bg-[#0088cc] hover:text-white",
                  };
                  return (
                    <div
                      key={idx}
                      className="my-6 p-6 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-4"
                    >
                      {data.heading && (
                        <div className="flex items-center gap-2 text-sm font-bold text-[#172033] font-headline">
                          <span className="material-symbols-outlined text-[#0284C7] text-lg">
                            share
                          </span>
                          <span>{data.heading}</span>
                        </div>
                      )}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {links.map((sLink: any, sIdx: number) => {
                          const pKey = (sLink.platform || "website").toLowerCase();
                          const colorCls =
                            platformBadgeColor[pKey] ||
                            "bg-[#0284C7]/10 text-[#0284C7] border-[#0284C7]/20 hover:bg-[#0284C7] hover:text-white";
                          return (
                            <a
                              key={sIdx}
                              href={sLink.url || "#"}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`p-3.5 rounded-xl border font-bold text-xs flex items-center justify-between transition-all ${colorCls}`}
                            >
                              <div className="flex items-center gap-2.5">
                                <span className="uppercase tracking-wider text-[10px] px-2 py-0.5 rounded bg-white/80 text-[#172033] font-extrabold">
                                  {sLink.platform || "Link"}
                                </span>
                                <span>{sLink.label || sLink.url}</span>
                              </div>
                              <span className="material-symbols-outlined text-sm">
                                open_in_new
                              </span>
                            </a>
                          );
                        })}
                      </div>
                    </div>
                  );
                }

                case "callout": {
                  const points = (data.points || []).filter((p: string) => p && p.trim());
                  const isSuccess = data.variant === "success";
                  const isWarning = data.variant === "warning";
                  const boxClasses = isSuccess
                    ? "bg-emerald-50/70 border-emerald-200 text-emerald-950"
                    : isWarning
                    ? "bg-amber-50/70 border-amber-200 text-amber-950"
                    : "bg-[#F0F9FF] border-[#BAE6FD] text-[#172033]";
                  const iconColor = isSuccess
                    ? "text-emerald-600"
                    : isWarning
                    ? "text-amber-600"
                    : "text-[#0284C7]";
                  return (
                    <div
                      key={idx}
                      className={`my-6 p-6 rounded-2xl border space-y-3 ${boxClasses}`}
                    >
                      <div className="flex items-center gap-2 font-headline font-bold text-base">
                        <span className={`material-symbols-outlined ${iconColor}`}>
                          {isSuccess ? "verified" : isWarning ? "warning" : "lightbulb"}
                        </span>
                        <span>{data.title}</span>
                      </div>
                      {points.length > 0 && (
                        <ul className="space-y-2 text-xs sm:text-sm text-[#334155] ps-1">
                          {points.map((pt: string, pIdx: number) => (
                            <li key={pIdx} className="flex items-start gap-2">
                              <span
                                className={`material-symbols-outlined text-sm mt-0.5 shrink-0 ${iconColor}`}
                              >
                                check_circle
                              </span>
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                }

                case "quote":
                  return (
                    <blockquote
                      key={idx}
                      className="my-6 p-6 rounded-2xl bg-[#F8FAFC] border-s-4 border-[#0284C7] space-y-2"
                    >
                      <p className="text-base italic font-medium text-[#172033] leading-relaxed">
                        &ldquo;{data.quote}&rdquo;
                      </p>
                      {(data.author || data.role) && (
                        <footer className="text-xs text-[#64748B] font-semibold">
                          — {data.author}
                          {data.role ? `, ${data.role}` : ""}
                        </footer>
                      )}
                    </blockquote>
                  );

                case "video": {
                  const embedUrl = extractYouTubeEmbedUrl(data.videoUrl);
                  return (
                    <div
                      key={idx}
                      className="my-8 rounded-2xl overflow-hidden border border-[#E2E8F0] bg-[#F8FAFC]"
                    >
                      {embedUrl ? (
                        <div className="aspect-video w-full">
                          <iframe
                            src={embedUrl}
                            title={data.title || "Embedded Video"}
                            className="w-full h-full"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        </div>
                      ) : (
                        <div className="p-6 flex items-center justify-between">
                          <span className="text-sm font-bold text-[#172033]">
                            {data.title || "Video Link"}
                          </span>
                          <a
                            href={data.videoUrl || "#"}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-4 py-2 rounded-xl bg-[#0284C7] text-white text-xs font-bold"
                          >
                            {isRtl ? "مشاهدة الفيديو" : "Watch Video"}
                          </a>
                        </div>
                      )}
                      {data.title && (
                        <div className="px-4 py-2.5 text-xs font-semibold text-[#64748B] border-t border-[#E2E8F0]">
                          {data.title}
                        </div>
                      )}
                    </div>
                  );
                }

                case "product_spotlight": {
                  const prodHref = `/${locale}/products/${data.productSlug || ""}`;
                  const prodImg = resolveStorefrontMediaUrl(data.productImage);
                  return (
                    <div
                      key={idx}
                      className="my-6 p-5 rounded-2xl bg-white border-2 border-[#0284C7]/30 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-5"
                    >
                      <div className="flex items-center gap-4">
                        {prodImg && (
                          <img
                            src={prodImg}
                            alt={data.productName || "Featured Product"}
                            className="w-20 h-20 rounded-xl object-contain bg-[#F8FAFC] border border-[#E2E8F0] p-2 shrink-0"
                          />
                        )}
                        <div className="space-y-1">
                          <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#F0F9FF] text-[#0284C7] text-[10px] font-extrabold uppercase">
                            {data.badgeText || (isRtl ? "منتج موصى به" : "Recommended Equipment")}
                          </span>
                          <h4 className="text-base font-extrabold text-[#172033] font-headline">
                            {data.productName}
                          </h4>
                          {data.productPrice && (
                            <p className="text-xs font-mono font-bold text-[#0284C7]">
                              {data.productPrice}
                            </p>
                          )}
                        </div>
                      </div>
                      <Link
                        href={prodHref}
                        className="px-5 py-3 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold whitespace-nowrap transition-colors"
                      >
                        {data.ctaText || (isRtl ? "عرض مواصفات المنتج" : "View Product")}
                      </Link>
                    </div>
                  );
                }

                case "table": {
                  const headers: string[] = Array.isArray(data.headers) ? data.headers : [];
                  const rows: string[][] = Array.isArray(data.rows) ? data.rows : [];
                  if (headers.length === 0 && rows.length === 0) return null;
                  return (
                    <div
                      key={idx}
                      className="my-6 rounded-2xl border border-[#E2E8F0] overflow-hidden bg-white shadow-2xs"
                    >
                      {data.caption && (
                        <div className="px-5 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs font-extrabold text-[#172033] uppercase tracking-wider">
                          {data.caption}
                        </div>
                      )}
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs text-start border-collapse">
                          {headers.length > 0 && (
                            <thead>
                              <tr className="bg-[#F1F5F9] border-b border-[#E2E8F0] text-[#172033] font-bold">
                                {headers.map((h, hIdx) => (
                                  <th key={hIdx} className="px-4 py-3 text-start">
                                    {h}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                          )}
                          <tbody className="divide-y divide-[#E2E8F0]">
                            {rows.map((r, rIdx) => (
                              <tr key={rIdx} className="hover:bg-[#F8FAFC]">
                                {r.map((cell, cIdx) => (
                                  <td
                                    key={cIdx}
                                    className={`px-4 py-3 ${
                                      cIdx === 0
                                        ? "font-bold text-[#172033]"
                                        : "text-[#475569]"
                                    }`}
                                  >
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                }

                case "faq": {
                  const faqItems = Array.isArray(data.items) ? data.items : [];
                  if (faqItems.length === 0) return null;
                  return (
                    <div
                      key={idx}
                      className="my-8 p-6 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-4"
                    >
                      <div className="flex items-center gap-2 text-base font-extrabold text-[#172033] font-headline">
                        <span className="material-symbols-outlined text-[#0284C7]">quiz</span>
                        <span>
                          {isRtl ? "الأسئلة الشائعة (FAQ)" : "Frequently Asked Questions"}
                        </span>
                      </div>
                      <div className="space-y-3">
                        {faqItems.map((fItem: any, fIdx: number) => (
                          <div
                            key={fIdx}
                            className="p-4 rounded-xl bg-white border border-[#E2E8F0] space-y-1.5"
                          >
                            <h4 className="text-sm font-bold text-[#172033]">
                              {fItem.question}
                            </h4>
                            <p className="text-xs text-[#475569] leading-relaxed">
                              {fItem.answer}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                }

                default:
                  return null;
              }
            })}
          </div>

          {/* Tags & Social Share Footer */}
          <div className="border-t border-[#E2E8F0] pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {post.tags && post.tags.length > 0 ? (
              <div className="flex flex-wrap gap-2 items-center">
                <span className="text-xs font-bold text-[#64748B] uppercase tracking-wider">
                  {isRtl ? "الوسوم:" : "Tags:"}
                </span>
                {post.tags.map((t: any) => (
                  <Link
                    key={t.blogTag?.id || t.blogTagId}
                    href={`/${locale}/blog?tag=${t.blogTag?.slug}`}
                    className="bg-[#F5F7FA] hover:bg-[#E2E8F0] border border-[#E2E8F0] text-[#475569] px-3 py-1 rounded-full text-xs font-semibold transition-colors"
                  >
                    #{t.blogTag?.name}
                  </Link>
                ))}
              </div>
            ) : (
              <div />
            )}

            {/* Social Sharing */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-[#64748B] uppercase tracking-wider me-1">
                {isRtl ? "مشاركة:" : "Share:"}
              </span>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`${trans?.title || ""} - ${articleUrl}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#F0FDF4] hover:border-[#BBF7D0] text-xs font-semibold text-[#16A34A] transition-colors"
              >
                WhatsApp
              </a>
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(articleUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#F0F9FF] hover:border-[#BAE6FD] text-xs font-semibold text-[#1877F2] transition-colors"
              >
                Facebook
              </a>
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(articleUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#F0F9FF] hover:border-[#BAE6FD] text-xs font-semibold text-[#0284C7] transition-colors"
              >
                LinkedIn
              </a>
            </div>
          </div>

          {/* CTA Box inside article */}
          <div className="bg-[#F0F9FF] border border-[#BAE6FD] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h3 className="text-lg font-extrabold text-[#172033] font-headline">
                {isRtl ? "هل تحتاج إلى استشارة أمنية لمشروعك؟" : "Need a Security System Consultation?"}
              </h3>
              <p className="text-xs text-[#475569] mt-1">
                {isRtl
                  ? "تواصل مع مهندسي بلاك بوينت للحصول على عرض سعر مخصص أو معاينة فنية."
                  : "Speak with Black Point Security engineers for a tailored quotation or technical assessment."}
              </p>
            </div>
            <Link
              href={`/${locale}/quote`}
              className="px-5 py-3 bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold text-xs rounded-xl whitespace-nowrap shadow-xs transition-colors"
            >
              {isRtl ? "اطلب عرض سعر" : "Request a Quote"}
            </Link>
          </div>
        </article>

        {/* Related Articles */}
        {relatedPosts.length > 0 && (
          <section className="mt-14 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-extrabold text-[#172033] font-headline">
                {isRtl ? "مقالات ذات صلة" : "Related Articles"}
              </h2>
              <Link
                href={`/${locale}/blog`}
                className="text-xs font-bold text-[#0284C7] hover:underline flex items-center gap-1"
              >
                {isRtl ? "عرض جميع المقالات" : "View All Articles"}
                <span className="material-symbols-outlined text-sm">
                  {isRtl ? "arrow_back" : "arrow_forward"}
                </span>
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedPosts.map((rPost: any) => {
                const rTrans =
                  rPost.translations?.find((t: any) => t.locale === locale) ||
                  rPost.translations?.[0] ||
                  {};
                const rImg = resolveStorefrontMediaUrl(rPost.featuredImageId);
                return (
                  <Link
                    key={rPost.id}
                    href={`/${locale}/blog/${rPost.slug}`}
                    className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden hover:border-[#0284C7]/40 hover:shadow-md transition-all group flex flex-col"
                  >
                    <div className="aspect-[16/10] bg-[#F5F7FA] overflow-hidden border-b border-[#E2E8F0]">
                      {rImg ? (
                        <img
                          src={rImg}
                          alt={rTrans.title || "Related Post"}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#94A3B8]">
                          <span className="material-symbols-outlined text-3xl">article</span>
                        </div>
                      )}
                    </div>
                    <div className="p-5 space-y-2 flex-1 flex flex-col justify-between">
                      <h3 className="text-sm font-bold text-[#172033] group-hover:text-[#0284C7] line-clamp-2">
                        {rTrans.title}
                      </h3>
                      <span className="text-[11px] text-[#64748B] block pt-2">
                        {new Date(rPost.createdAt).toLocaleDateString(locale)}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </main>

      {/* Structured Data (Article + Breadcrumb + FAQPage + Custom SEO Schema) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}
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

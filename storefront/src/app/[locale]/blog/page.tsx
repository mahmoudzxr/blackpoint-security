import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import { API_BASE_URL, resolveStorefrontMediaUrl } from "@/lib/api";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string; tag?: string; search?: string }>;
}

export const metadata: Metadata = {
  title: "Blog & Security Insights | Black Point Security",
  description:
    "Explore technical guides, security analysis, access control best practices, and surveillance insights from Black Point Security Egypt.",
};

async function fetchBlogPosts(locale: string, filters: { category?: string; tag?: string; search?: string }) {
  try {
    let url = `${API_BASE_URL}/v1/blog/posts`;
    const queryParts: string[] = [];
    if (filters.category) queryParts.push(`categorySlug=${encodeURIComponent(filters.category)}`);
    if (filters.tag) queryParts.push(`tagSlug=${encodeURIComponent(filters.tag)}`);
    if (filters.search) queryParts.push(`search=${encodeURIComponent(filters.search)}`);
    if (queryParts.length > 0) {
      url += `?${queryParts.join("&")}`;
    }

    const res = await fetch(url, { next: { revalidate: 60 } });
    if (res.ok) {
      const body = await res.json();
      return body.data ?? body ?? [];
    }
  } catch (e) {
    console.error("Failed to fetch blog posts:", e);
  }
  return [];
}

async function fetchCategories() {
  try {
    const res = await fetch(`${API_BASE_URL}/v1/blog/categories`, { next: { revalidate: 60 } });
    if (res.ok) {
      const body = await res.json();
      return body.data ?? body ?? [];
    }
  } catch (e) {
    console.error("Failed to fetch blog categories:", e);
  }
  return [];
}

function estimateReadingTime(trans: any): number {
  if (!trans) return 3;
  let text = `${trans.title || ""} ${trans.excerpt || ""} `;
  if (Array.isArray(trans.bodyBlocks)) {
    for (const block of trans.bodyBlocks) {
      if (block?.data?.text) text += `${block.data.text} `;
      if (block?.data?.html) text += `${String(block.data.html).replace(/<[^>]+>/g, " ")} `;
    }
  }
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.ceil(words / 180));
}

export default async function BlogIndexPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const filters = await searchParams;
  const isRtl = locale === "ar";

  const [posts, categories] = await Promise.all([
    fetchBlogPosts(locale, filters),
    fetchCategories(),
  ]);

  const activeCategory = filters.category || "";
  const featuredPost = !filters.search && !activeCategory && posts.length > 0 ? posts[0] : null;
  const gridPosts = featuredPost ? posts.slice(1) : posts;

  return (
    <div className="bg-[#F5F7FA] min-h-screen pb-20">
      {/* Header Banner */}
      <section className="bg-white border-b border-[#E2E8F0] py-14 px-6">
        <div className="max-w-screen-2xl mx-auto flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#0284C7]/20 bg-[#F0F9FF] text-[#0284C7] text-xs font-bold uppercase tracking-wider mb-4">
              <span className="material-symbols-outlined text-[15px]">rss_feed</span>
              {isRtl ? "المدونة والمعرفة التقنية" : "Technical Knowledge & Insights"}
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-[#172033] font-headline">
              {isRtl ? "المدونة والتحليلات الأمنية" : "Blog & Security Insights"}
            </h1>
            <p className="text-sm md:text-base text-[#64748B] mt-3 max-w-2xl leading-relaxed">
              {isRtl
                ? "استكشف أحدث المقالات والأدلة الهندسية والتحليلات الأمنية لأنظمة المراقبة والتحكم بالدخول والبوابات الذكية في مصر."
                : "Explore engineering guides, product comparisons, and security infrastructure analysis from Black Point Security specialists."}
            </p>
          </div>

          {/* Search Form */}
          <form method="GET" action={`/${locale}/blog`} className="w-full lg:w-96 flex gap-2">
            {activeCategory && <input type="hidden" name="category" value={activeCategory} />}
            <div className="relative flex-1">
              <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B] text-[18px]">
                search
              </span>
              <input
                type="text"
                name="search"
                defaultValue={filters.search || ""}
                placeholder={isRtl ? "ابحث في المقالات..." : "Search articles..."}
                className="w-full bg-[#F5F7FA] border border-[#E2E8F0] focus:bg-white focus:border-[#0284C7] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#172033] placeholder:text-[#94A3B8] outline-none transition-colors"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
            >
              {isRtl ? "بحث" : "Search"}
            </button>
          </form>
        </div>
      </section>

      <main className="w-full max-w-screen-2xl mx-auto px-6 pt-10 space-y-10">
        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2 items-center justify-between bg-white border border-[#E2E8F0] p-4 rounded-2xl shadow-xs">
          <div className="flex flex-wrap gap-2 items-center">
            <Link
              href={`/${locale}/blog`}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                !activeCategory
                  ? "bg-[#0284C7] border-[#0284C7] text-white shadow-xs"
                  : "bg-[#F5F7FA] border-[#E2E8F0] text-[#64748B] hover:text-[#172033] hover:border-[#CBD5E1]"
              }`}
            >
              {isRtl ? "جميع المقالات" : "All Articles"}
            </Link>
            {categories.map((cat: any) => {
              const isSelected = activeCategory === cat.slug;
              return (
                <Link
                  key={cat.id}
                  href={`/${locale}/blog?category=${cat.slug}`}
                  className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                    isSelected
                      ? "bg-[#0284C7] border-[#0284C7] text-white shadow-xs"
                      : "bg-[#F5F7FA] border-[#E2E8F0] text-[#64748B] hover:text-[#172033] hover:border-[#CBD5E1]"
                  }`}
                >
                  {cat.name}
                </Link>
              );
            })}
          </div>

          <div className="text-xs text-[#64748B] font-medium">
            {isRtl ? (
              <>إجمالي المقالات: <strong className="text-[#172033]">{posts.length}</strong></>
            ) : (
              <>Showing <strong className="text-[#172033]">{posts.length}</strong> articles</>
            )}
            {filters.search && (
              <span className="ml-2">
                • <strong className="text-[#0284C7]">&quot;{filters.search}&quot;</strong>{" "}
                <Link href={`/${locale}/blog`} className="text-[#DC2626] underline ml-1">
                  {isRtl ? "مسح" : "Clear"}
                </Link>
              </span>
            )}
          </div>
        </div>

        {/* Featured Article Hero */}
        {featuredPost && (() => {
          const fTrans =
            featuredPost.translations?.find((t: any) => t.locale === locale) ||
            featuredPost.translations?.[0] ||
            {};
          const coverUrl = resolveStorefrontMediaUrl(featuredPost.featuredImageId);
          const readMin = estimateReadingTime(fTrans);
          return (
            <div className="bg-white rounded-3xl border border-[#E2E8F0] overflow-hidden shadow-xs hover:shadow-md transition-all grid grid-cols-1 lg:grid-cols-12">
              <Link
                href={`/${locale}/blog/${featuredPost.slug}`}
                className="lg:col-span-7 aspect-[16/10] lg:aspect-auto bg-[#F5F7FA] relative overflow-hidden block group"
              >
                {coverUrl ? (
                  <img
                    src={coverUrl}
                    alt={fTrans.title || "Featured Article"}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full min-h-[280px] flex items-center justify-center text-[#94A3B8]">
                    <span className="material-symbols-outlined text-6xl">article</span>
                  </div>
                )}
                <span className="absolute top-4 left-4 bg-[#0284C7] text-white text-[11px] font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full shadow-xs">
                  {isRtl ? "مقال مميز" : "Featured Article"}
                </span>
              </Link>
              <div className="lg:col-span-5 p-8 lg:p-10 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#64748B]">
                    {featuredPost.category && (
                      <span className="px-3 py-1 rounded-full bg-[#F0F9FF] text-[#0284C7] font-bold border border-[#BAE6FD]">
                        {featuredPost.category.name}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-[15px]">calendar_today</span>
                      {new Date(featuredPost.createdAt).toLocaleDateString(locale)}
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-[15px]">schedule</span>
                      {readMin} {isRtl ? "دقائق قراءة" : "min read"}
                    </span>
                  </div>
                  <Link href={`/${locale}/blog/${featuredPost.slug}`}>
                    <h2 className="text-2xl md:text-3xl font-extrabold text-[#172033] hover:text-[#0284C7] transition-colors font-headline leading-snug">
                      {fTrans.title}
                    </h2>
                  </Link>
                  {fTrans.excerpt && (
                    <p className="text-sm text-[#64748B] leading-relaxed line-clamp-3">
                      {fTrans.excerpt}
                    </p>
                  )}
                </div>

                <div className="pt-6 mt-6 border-t border-[#E2E8F0]">
                  <Link
                    href={`/${locale}/blog/${featuredPost.slug}`}
                    className="inline-flex items-center gap-2 text-sm font-bold text-[#0284C7] hover:text-[#0369A1]"
                  >
                    {isRtl ? "اقرأ المقال كاملاً" : "Read Full Article"}
                    <span className={`material-symbols-outlined text-[18px] ${isRtl ? "rotate-180" : ""}`}>
                      arrow_forward
                    </span>
                  </Link>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Blog Post Grid */}
        {posts.length === 0 ? (
          <div className="text-center py-20 bg-white border border-[#E2E8F0] rounded-2xl p-8">
            <span className="material-symbols-outlined text-5xl text-[#94A3B8] mb-3">article</span>
            <h3 className="text-base font-bold text-[#172033]">
              {isRtl ? "لم يتم العثور على مقالات" : "No articles found"}
            </h3>
            <p className="text-xs text-[#64748B] mt-1">
              {isRtl
                ? "جرّب تغيير كلمة البحث أو تصفح جميع التصنيفات."
                : "Try adjusting your search filter or browse all categories."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {gridPosts.map((post: any) => {
              const trans =
                post.translations?.find((t: any) => t.locale === locale) ||
                post.translations?.[0] ||
                {};
              const coverUrl = resolveStorefrontMediaUrl(post.featuredImageId);
              const readMin = estimateReadingTime(trans);

              return (
                <article
                  key={post.id}
                  className="rounded-2xl border border-[#E2E8F0] bg-white overflow-hidden flex flex-col justify-between hover:border-[#0284C7]/40 hover:shadow-md transition-all duration-300 group"
                >
                  <Link href={`/${locale}/blog/${post.slug}`} className="flex-1 flex flex-col">
                    <div className="aspect-[16/10] bg-[#F5F7FA] relative overflow-hidden border-b border-[#E2E8F0]">
                      {coverUrl ? (
                        <img
                          src={coverUrl}
                          alt={trans.title || "Blog Post"}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#94A3B8]">
                          <span className="material-symbols-outlined text-4xl">article</span>
                        </div>
                      )}
                      {post.category && (
                        <span className="absolute top-3.5 left-3.5 bg-white/95 text-[#0284C7] text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border border-[#E2E8F0] shadow-xs">
                          {post.category.name}
                        </span>
                      )}
                    </div>
                    <div className="p-6 space-y-3">
                      <div className="text-[11px] text-[#64748B] flex items-center gap-3">
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-[13px]">calendar_today</span>
                          {new Date(post.createdAt).toLocaleDateString(locale)}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-[13px]">schedule</span>
                          {readMin} {isRtl ? "د قراءة" : "min read"}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold font-headline text-[#172033] group-hover:text-[#0284C7] transition-colors leading-snug line-clamp-2">
                        {trans.title}
                      </h3>
                      <p className="text-xs text-[#64748B] leading-relaxed line-clamp-3">
                        {trans.excerpt}
                      </p>
                    </div>
                  </Link>
                  <div className="px-6 pb-6 pt-3 border-t border-[#F1F5F9]">
                    <Link
                      href={`/${locale}/blog/${post.slug}`}
                      className="text-xs font-bold text-[#0284C7] hover:text-[#0369A1] flex items-center gap-1.5"
                    >
                      {isRtl ? "اقرأ المزيد" : "Read Full Article"}
                      <span className={`material-symbols-outlined text-sm ${isRtl ? "rotate-180" : ""}`}>
                        arrow_forward
                      </span>
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

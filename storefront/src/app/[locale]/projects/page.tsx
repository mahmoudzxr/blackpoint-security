import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import { API_BASE_URL, resolveStorefrontMediaUrl } from "@/lib/api";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string }>;
}

export const metadata: Metadata = {
  title: "Our Projects & Security Deployments | Black Point Security",
  description:
    "Explore verified security installations, access control deployments, and surveillance projects by Black Point Security across Egypt.",
};

async function fetchProjects() {
  try {
    const res = await fetch(`${API_BASE_URL}/v1/projects`, { next: { revalidate: 60 } });
    if (res.ok) {
      const body = await res.json();
      return body.data ?? body ?? [];
    }
  } catch (err) {
    console.error("Failed to fetch projects:", err);
  }
  return [];
}

export default async function ProjectsPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { category } = await searchParams;
  const isRtl = locale === "ar";
  const allProjects = await fetchProjects();

  const categories = Array.from(
    new Set(
      allProjects
        .map((p: any) =>
          isRtl
            ? p.categoryAr || p.categoryEn || p.category
            : p.categoryEn || p.category || p.categoryAr
        )
        .filter(Boolean)
    )
  ) as string[];

  const filteredProjects = category
    ? allProjects.filter((p: any) => {
        const pCat = isRtl
          ? p.categoryAr || p.categoryEn || p.category
          : p.categoryEn || p.category || p.categoryAr;
        return pCat === category;
      })
    : allProjects;

  return (
    <div className="bg-[#F5F7FA] min-h-screen pb-20">
      {/* Hero Banner */}
      <section className="bg-white border-b border-[#E2E8F0] py-16 px-6">
        <div className="max-w-screen-2xl mx-auto flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#0284C7]/20 bg-[#F0F9FF] text-[#0284C7] text-xs font-bold uppercase tracking-wider mb-4">
              <span className="material-symbols-outlined text-[15px]">domain_verification</span>
              {isRtl ? "سجل المشروعات والتنفيذ الهندسي" : "Engineering & Deployment Portfolio"}
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-[#172033] font-headline">
              {isRtl ? "مشاريعنا المنفذة" : "Our Completed Projects"}
            </h1>
            <p className="text-sm md:text-base text-[#64748B] mt-3 max-w-2xl leading-relaxed">
              {isRtl
                ? "تقدم بلاك بوينت سيكيوريتي حلولاً أمنية متكاملة للمجمعات السكنية والمباني التجارية والمصانع والمؤسسات في مصر."
                : "Black Point Security delivers turnkey access control, gate automation, parking management, and surveillance deployments across residential, commercial, and industrial facilities."}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href={`/${locale}/quote`}
              className="px-6 py-3 bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold text-xs rounded-xl transition-colors shadow-xs"
            >
              {isRtl ? "اطلب معاينة أو عرض سعر لمشروعك" : "Request Project Consultation"}
            </Link>
            <Link
              href={`/${locale}/about#contact`}
              className="px-6 py-3 bg-[#F5F7FA] hover:bg-[#E2E8F0] text-[#172033] border border-[#E2E8F0] font-bold text-xs rounded-xl transition-colors"
            >
              {isRtl ? "تواصل مع قسم المشروعات" : "Contact Engineering Team"}
            </Link>
          </div>
        </div>
      </section>

      <main className="max-w-screen-2xl mx-auto px-6 pt-12 space-y-10">
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-2 items-center bg-white border border-[#E2E8F0] p-4 rounded-2xl">
            <Link
              href={`/${locale}/projects`}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                !category
                  ? "bg-[#0284C7] border-[#0284C7] text-white"
                  : "bg-[#F5F7FA] border-[#E2E8F0] text-[#64748B] hover:text-[#172033]"
              }`}
            >
              {isRtl ? "جميع القطاعات" : "All Sectors"}
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat}
                href={`/${locale}/projects?category=${encodeURIComponent(cat)}`}
                className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                  category === cat
                    ? "bg-[#0284C7] border-[#0284C7] text-white"
                    : "bg-[#F5F7FA] border-[#E2E8F0] text-[#64748B] hover:text-[#172033]"
                }`}
              >
                {cat}
              </Link>
            ))}
          </div>
        )}

        {filteredProjects.length === 0 ? (
          <div className="bg-white border border-[#E2E8F0] rounded-3xl p-10 md:p-14 text-center max-w-3xl mx-auto space-y-5 shadow-xs">
            <div className="w-16 h-16 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD] text-[#0284C7] flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-3xl">engineering</span>
            </div>
            <h2 className="text-2xl font-extrabold text-[#172033] font-headline">
              {isRtl
                ? "حلول مشاريع مخصصة للمنشآت السكنية والتجارية والصناعية"
                : "Tailored Security Deployments for Every Facility"}
            </h2>
            <p className="text-sm text-[#64748B] leading-relaxed max-w-xl mx-auto">
              {isRtl
                ? "يعمل فريقنا الهندسي على توريد وتركيب أنظمة التحكم في الدخول والبوابات الأوتوماتيكية وكاميرات المراقبة وفق متطلبات كل منشأة. تواصل معنا لمناقشة مشروعك القادم أو طلب سابقة الأعمال التفصيلية."
                : "Our engineering team designs, supplies, and commissions integrated security systems tailored to your site requirements. Contact our projects department to discuss your facility or request relevant reference deployments."}
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <Link
                href={`/${locale}/quote`}
                className="px-6 py-3 bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold text-xs rounded-xl transition-colors"
              >
                {isRtl ? "اطلب عرض سعر لمشروعك" : "Request a Project Quote"}
              </Link>
              <Link
                href={`/${locale}/products`}
                className="px-6 py-3 bg-[#F5F7FA] hover:bg-[#E2E8F0] text-[#172033] border border-[#E2E8F0] font-bold text-xs rounded-xl transition-colors"
              >
                {isRtl ? "استكشف كتالوج الأنظمة" : "Explore Product Catalog"}
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProjects.map((project: any) => {
              const title = isRtl
                ? project.titleAr || project.titleEn
                : project.titleEn || project.titleAr;
              const desc = isRtl
                ? project.summaryAr || project.descriptionAr || project.summaryEn || project.descriptionEn
                : project.summaryEn || project.descriptionEn || project.summaryAr || project.descriptionAr;
              const catLabel = isRtl
                ? project.categoryAr || project.categoryEn || project.category
                : project.categoryEn || project.category || project.categoryAr;
              const locLabel = isRtl
                ? project.locationAr || project.clientOrLocationAr || project.locationEn || project.location
                : project.locationEn || project.clientOrLocationEn || project.location || project.locationAr;
              const dateLabel = project.completionDate || project.completedDate || project.year;
              const imgUrl = resolveStorefrontMediaUrl(
                project.coverImageUrl || project.imageUrl || project.resolvedImageUrl
              );

              return (
                <article
                  key={project.id}
                  className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-xs hover:shadow-md hover:border-[#0284C7]/40 transition-all flex flex-col justify-between group"
                >
                  <div>
                    <div className="aspect-[16/10] bg-[#F5F7FA] relative overflow-hidden border-b border-[#E2E8F0]">
                      {imgUrl ? (
                        <img
                          src={imgUrl}
                          alt={title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#94A3B8]">
                          <span className="material-symbols-outlined text-5xl">apartment</span>
                        </div>
                      )}
                      {catLabel && (
                        <span className="absolute top-3.5 left-3.5 bg-white/95 text-[#0284C7] text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border border-[#E2E8F0]">
                          {catLabel}
                        </span>
                      )}
                    </div>
                    <div className="p-6 space-y-3">
                      <h2 className="text-lg font-extrabold text-[#172033] font-headline">
                        {title}
                      </h2>
                      {desc && (
                        <p className="text-xs text-[#64748B] leading-relaxed">{desc}</p>
                      )}
                    </div>
                  </div>

                  {(locLabel || dateLabel) && (
                    <div className="px-6 py-4 bg-[#F8FAFC] border-t border-[#E2E8F0] flex flex-wrap items-center gap-4 text-[11px] text-[#64748B]">
                      {locLabel && (
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px] text-[#0284C7]">
                            location_on
                          </span>
                          {locLabel}
                        </span>
                      )}
                      {dateLabel && (
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px] text-[#0284C7]">
                            event
                          </span>
                          {dateLabel}
                        </span>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

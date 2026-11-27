"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { adminFetch, STOREFRONT_BASE_URL } from "@/lib/api";
import { useLanguage } from "@/lib/LanguageContext";

interface BlogCategory {
  id: string;
  slug: string;
  name: string;
}

interface BlogTag {
  id: string;
  slug: string;
  name: string;
}

interface BlogPostTranslation {
  locale: string;
  title: string;
}

interface BlogPost {
  id: string;
  slug: string;
  status: "draft" | "published" | "archived";
  createdAt: string;
  category?: BlogCategory;
  translations: BlogPostTranslation[];
}

export default function BlogManager() {
  const router = useRouter();
  const { locale, t } = useLanguage();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [tags, setTags] = useState<BlogTag[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal states
  const [showCreatePostModal, setShowCreatePostModal] = useState(false);
  const [showCatModal, setShowCatModal] = useState(false);
  const [showTagModal, setShowTagModal] = useState(false);

  // New Post Form
  const [slug, setSlug] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [creatingPost, setCreatingPost] = useState(false);

  // Category Form
  const [catName, setCatName] = useState("");
  const [catSlug, setCatSlug] = useState("");
  const [savingCat, setSavingCat] = useState(false);

  // Tag Form
  const [tagName, setTagName] = useState("");
  const [tagSlug, setTagSlug] = useState("");
  const [savingTag, setSavingTag] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [postRes, catRes, tagRes] = await Promise.all([
        adminFetch("http://localhost:5000/v1/admin/blog/posts"),
        adminFetch("http://localhost:5000/v1/admin/blog/categories"),
        adminFetch("http://localhost:5000/v1/admin/blog/tags"),
      ]);

      if (postRes.ok && catRes.ok && tagRes.ok) {
        const postsBody = await postRes.json();
        const catsBody = await catRes.json();
        const tagsBody = await tagRes.json();

        setPosts(postsBody.data ?? postsBody);
        setCategories(catsBody.data ?? catsBody);
        setTags(tagsBody.data ?? tagsBody);
      } else {
        setError(t.failedLoadingArticles || "Failed loading blog data from NestJS.");
      }
    } catch (err) {
      setError(t.unableConnectApi || "Unable to connect to NestJS API.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slug || !titleEn || !categoryId) {
      alert(locale === "ar" ? "يرجى ملء جميع الحقول المطلوبة." : "Please fill all required fields.");
      return;
    }
    setCreatingPost(true);

    const payload = {
      slug: slug.toLowerCase().replace(/[^a-z0-9-_]/g, ""),
      categoryId,
      status: "draft",
      translations: [
        { locale: "en", title: titleEn, bodyBlocks: [] },
      ],
      tagIds: [],
    };

    try {
      const res = await adminFetch("http://localhost:5000/v1/admin/blog/posts", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const createdPost = await res.json();
        const postId = createdPost.data?.id || createdPost.id;
        router.push(`/blog/${postId}`);
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(errData.message || (locale === "ar" ? "فشل إنشاء المقال." : "Failed to create blog post."));
      }
    } catch (err) {
      alert(locale === "ar" ? "خطأ في الاتصال بالخادم." : "Error contacting NestJS API.");
    } finally {
      setCreatingPost(false);
    }
  };

  // Category actions
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName || !catSlug) return;
    setSavingCat(true);
    try {
      const res = await adminFetch("http://localhost:5000/v1/admin/blog/categories", {
        method: "POST",
        body: JSON.stringify({ name: catName, slug: catSlug.toLowerCase() }),
      });
      if (res.ok) {
        setCatName("");
        setCatSlug("");
        const freshCats = await adminFetch("http://localhost:5000/v1/admin/blog/categories");
        if (freshCats.ok) {
          const body = await freshCats.json();
          setCategories(body.data ?? body);
        }
      } else {
        alert(locale === "ar" ? "فشل حفظ الفئة." : "Failed to save category.");
      }
    } catch (err) {
      alert(locale === "ar" ? "خطأ في الاتصال بالخادم." : "Error saving category.");
    } finally {
      setSavingCat(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm(t.deleteCategoryConfirm || "Are you sure? This category will be deleted from all associated posts.")) return;
    try {
      const res = await adminFetch(`http://localhost:5000/v1/admin/blog/categories/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        const freshCats = await adminFetch("http://localhost:5000/v1/admin/blog/categories");
        if (freshCats.ok) {
          const body = await freshCats.json();
          setCategories(body.data ?? body);
        }
      }
    } catch (err) {
      alert(locale === "ar" ? "خطأ في حذف الفئة." : "Error deleting category.");
    }
  };

  // Tag actions
  const handleSaveTag = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tagName || !tagSlug) return;
    setSavingTag(true);
    try {
      const res = await adminFetch("http://localhost:5000/v1/admin/blog/tags", {
        method: "POST",
        body: JSON.stringify({ name: tagName, slug: tagSlug.toLowerCase() }),
      });
      if (res.ok) {
        setTagName("");
        setTagSlug("");
        const freshTags = await adminFetch("http://localhost:5000/v1/admin/blog/tags");
        if (freshTags.ok) {
          const body = await freshTags.json();
          setTags(body.data ?? body);
        }
      } else {
        alert(locale === "ar" ? "فشل حفظ الكلمة الدلالية." : "Failed to save tag.");
      }
    } catch (err) {
      alert(locale === "ar" ? "خطأ في حفظ الكلمة الدلالية." : "Error saving tag.");
    } finally {
      setSavingTag(false);
    }
  };

  const handleDeleteTag = async (id: string) => {
    if (!confirm(t.deleteTagConfirm || "Are you sure you want to delete this tag?")) return;
    try {
      const res = await adminFetch(`http://localhost:5000/v1/admin/blog/tags/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        const freshTags = await adminFetch("http://localhost:5000/v1/admin/blog/tags");
        if (freshTags.ok) {
          const body = await freshTags.json();
          setTags(body.data ?? body);
        }
      }
    } catch (err) {
      alert(locale === "ar" ? "خطأ في حذف الكلمة الدلالية." : "Error deleting tag.");
    }
  };

  const handleDeletePost = async (id: string) => {
    if (!confirm(t.confirmDeletePost || "Are you sure you want to delete this blog post?")) return;
    try {
      const res = await adminFetch(`http://localhost:5000/v1/admin/blog/posts/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        fetchData();
      } else {
        alert(locale === "ar" ? "فشل حذف المقال." : "Failed to delete post.");
      }
    } catch (err) {
      alert(locale === "ar" ? "خطأ في حذف المقال." : "Error deleting post.");
    }
  };

  const getTitle = (post: BlogPost) => {
    const currentTrans = post.translations?.find((t) => t.locale === locale);
    const enTrans = post.translations?.find((t) => t.locale === "en");
    const arTrans = post.translations?.find((t) => t.locale === "ar");
    return currentTrans?.title || enTrans?.title || arTrans?.title || "Untitled Article";
  };

  return (
    <div className="space-y-6" dir={locale === "ar" ? "rtl" : "ltr"}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold font-headline text-on-surface text-secondary-container">
            {t.blogPosts || "Blog Posts"}
          </h2>
          <p className="text-xs text-on-surface-variant font-light mt-1">
            {t.blogSubtitle || "Write localized stories, product updates, and technical guides. Add SEO tags and organize with categories/tags."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowCatModal(true)}
            className="border border-outline-variant hover:bg-secondary/40 text-on-surface text-xs font-semibold px-4 py-2.5 rounded-lg transition-colors cursor-pointer bg-secondary"
          >
            {t.manageCategories || "Manage Categories"}
          </button>
          <button
            onClick={() => setShowTagModal(true)}
            className="border border-outline-variant hover:bg-secondary/40 text-on-surface text-xs font-semibold px-4 py-2.5 rounded-lg transition-colors cursor-pointer bg-secondary"
          >
            {t.manageTags || "Manage Tags"}
          </button>
          <button
            onClick={() => {
              setSlug("");
              setTitleEn("");
              setCategoryId(categories[0]?.id || "");
              setShowCreatePostModal(true);
            }}
            className="bg-primary hover:bg-primary-hover text-on-primary text-xs font-semibold px-4 py-2.5 rounded-lg flex items-center gap-2 cursor-pointer transition-colors shadow-sm"
          >
            <span className="material-symbols-outlined text-sm">add</span>
            {t.createArticleBtn || "Create Article"}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-yellow-500/20 bg-yellow-500/5 text-yellow-400 text-xs">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-20 text-on-surface-variant font-light text-sm">
          {t.loadingArticles || "Loading blog database..."}
        </div>
      ) : posts.length === 0 ? (
        <div className="border border-outline-variant bg-surface-container-low/40 rounded-2xl p-12 text-center">
          <span className="material-symbols-outlined text-4xl text-on-surface-variant mb-3">edit_note</span>
          <h3 className="text-sm font-semibold text-on-surface">
            {t.noPostsCreated || "No Blog Posts Created"}
          </h3>
          <p className="text-xs text-on-surface-variant mt-1 max-w-sm mx-auto">
            {t.getStartedBlog || "Share news, guides, or updates with your customers by publishing your first article."}
          </p>
        </div>
      ) : (
        <div className="border border-outline-variant bg-surface-container-low/30 rounded-2xl overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant bg-surface-container-high/40 text-[11px] font-bold text-on-surface-variant tracking-wider uppercase">
                <th className="px-6 py-4">{t.articleTitleCol || "Article Title"}</th>
                <th className="px-6 py-4">{t.articleCategoryCol || "Category"}</th>
                <th className="px-6 py-4">{t.pageSlugCol || "Path / Slug"}</th>
                <th className="px-6 py-4">{t.articleStatusCol || "Status"}</th>
                <th className="px-6 py-4">{t.articleCreatedCol || "Created At"}</th>
                <th className={`px-6 py-4 ${locale === "ar" ? "text-left" : "text-right"}`}>{t.pageActionsCol || "Actions"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/60 text-xs">
              {posts.map((post) => (
                <tr key={post.id} className="hover:bg-surface-container-high/20 transition-colors">
                  <td className="px-6 py-4 font-semibold text-on-surface">
                    {getTitle(post)}
                  </td>
                  <td className="px-6 py-4 text-on-surface-variant">
                    {post.category?.name || (locale === "ar" ? "غير مصنف" : "Uncategorized")}
                  </td>
                  <td className="px-6 py-4 text-on-surface-variant font-mono text-left" dir="ltr">
                    /blog/{post.slug}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        post.status === "published"
                          ? "bg-green-500/10 text-green-400"
                          : post.status === "archived"
                          ? "bg-on-surface-variant/10 text-on-surface-variant"
                          : "bg-yellow-500/10 text-yellow-400"
                      }`}
                    >
                      {post.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-on-surface-variant/80">
                    {new Date(post.createdAt).toLocaleDateString()}
                  </td>
                  <td className={`px-6 py-4 space-x-1.5 ${locale === "ar" ? "text-left space-x-reverse" : "text-right"}`}>
                    <button
                      onClick={() => router.push(`/blog/${post.id}`)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-outline-variant hover:border-primary text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[14px]">edit</span>
                      {t.actionEdit || "Edit"}
                    </button>
                    <a
                      href={`${STOREFRONT_BASE_URL}/${locale}/blog/${post.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-outline-variant hover:border-green-500 text-on-surface-variant hover:text-green-500 transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                      {t.actionView || "View"}
                    </a>
                    <button
                      onClick={() => handleDeletePost(post.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-outline-variant hover:border-red-500 text-on-surface-variant hover:text-red-400 transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[14px]">delete</span>
                      {t.actionDelete || "Delete"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Categories modal */}
      {showCatModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-surface border border-outline-variant w-full max-w-lg rounded-2xl shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-outline-variant flex justify-between items-center bg-surface-container-high/40">
              <h3 className="font-headline font-bold text-sm text-on-surface">
                {t.blogCategoryTitle || "Blog Category Manager"}
              </h3>
              <button onClick={() => setShowCatModal(false)} className="text-on-surface-variant hover:text-on-surface cursor-pointer">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="p-6 space-y-6">
              {/* Form to create */}
              <form onSubmit={handleSaveCategory} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end text-xs">
                <div className="sm:col-span-1">
                  <label className="block text-[9px] font-bold uppercase text-on-surface-variant mb-1">{t.blogCategoryName || "Category Name"}</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Technology"
                    value={catName}
                    onChange={(e) => {
                      setCatName(e.target.value);
                      if (!catSlug) setCatSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, "-"));
                    }}
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-1">
                  <label className="block text-[9px] font-bold uppercase text-on-surface-variant mb-1">{t.blogCategorySlug || "Slug"}</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. tech"
                    value={catSlug}
                    onChange={(e) => setCatSlug(e.target.value)}
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface focus:outline-none font-mono text-left"
                    dir="ltr"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingCat}
                  className="bg-primary hover:bg-primary-hover text-on-primary text-xs font-semibold py-2 px-4 rounded-lg cursor-pointer transition-colors shadow-sm"
                >
                  {savingCat ? t.saving : t.addCategoryBtn || "Add Category"}
                </button>
              </form>

              {/* Table list */}
              <div className="max-h-60 overflow-y-auto border border-outline-variant rounded-xl divide-y divide-outline-variant/60 text-xs bg-secondary/10">
                {categories.length === 0 ? (
                  <div className="p-4 text-center text-on-surface-variant">{locale === "ar" ? "لا توجد فئات بعد." : "No categories yet."}</div>
                ) : (
                  categories.map((cat) => (
                    <div key={cat.id} className="flex justify-between items-center px-4 py-3 hover:bg-surface-container-high/20">
                      <div>
                        <span className="font-semibold text-on-surface">{cat.name}</span>
                        <span className="text-on-surface-variant font-mono ml-2 text-left" dir="ltr">({cat.slug})</span>
                      </div>
                      <button
                        onClick={() => handleDeleteCategory(cat.id)}
                        className="text-red-400 hover:text-red-500 cursor-pointer font-bold hover:underline"
                      >
                        {t.actionDelete || "Delete"}
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tags modal */}
      {showTagModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-surface border border-outline-variant w-full max-w-lg rounded-2xl shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-outline-variant flex justify-between items-center bg-surface-container-high/40">
              <h3 className="font-headline font-bold text-sm text-on-surface">
                {t.blogTagTitle || "Blog Tag Manager"}
              </h3>
              <button onClick={() => setShowTagModal(false)} className="text-on-surface-variant hover:text-on-surface cursor-pointer">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="p-6 space-y-6">
              {/* Form to create */}
              <form onSubmit={handleSaveTag} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end text-xs">
                <div className="sm:col-span-1">
                  <label className="block text-[9px] font-bold uppercase text-on-surface-variant mb-1">{t.blogTagName || "Tag Name"}</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CCTV"
                    value={tagName}
                    onChange={(e) => {
                      setTagName(e.target.value);
                      if (!tagSlug) setTagSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, "-"));
                    }}
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-1">
                  <label className="block text-[9px] font-bold uppercase text-on-surface-variant mb-1">{t.blogTagSlug || "Slug"}</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. cctv"
                    value={tagSlug}
                    onChange={(e) => setTagSlug(e.target.value)}
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface focus:outline-none font-mono text-left"
                    dir="ltr"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingTag}
                  className="bg-primary hover:bg-primary-hover text-on-primary text-xs font-semibold py-2 px-4 rounded-lg cursor-pointer transition-colors shadow-sm"
                >
                  {savingTag ? t.saving : t.addTagBtn || "Add Tag"}
                </button>
              </form>

              {/* Table list */}
              <div className="max-h-60 overflow-y-auto border border-outline-variant rounded-xl divide-y divide-outline-variant/60 text-xs bg-secondary/10">
                {tags.length === 0 ? (
                  <div className="p-4 text-center text-on-surface-variant">{locale === "ar" ? "لا توجد كلمات دلالية بعد." : "No tags yet."}</div>
                ) : (
                  tags.map((tag) => (
                    <div key={tag.id} className="flex justify-between items-center px-4 py-3 hover:bg-surface-container-high/20">
                      <div>
                        <span className="font-semibold text-on-surface">{tag.name}</span>
                        <span className="text-on-surface-variant font-mono ml-2 text-left" dir="ltr">({tag.slug})</span>
                      </div>
                      <button
                        onClick={() => handleDeleteTag(tag.id)}
                        className="text-red-400 hover:text-red-500 cursor-pointer font-bold hover:underline"
                      >
                        {t.actionDelete || "Delete"}
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Post Modal */}
      {showCreatePostModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-surface border border-outline-variant w-full max-w-md rounded-2xl shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-outline-variant flex justify-between items-center bg-surface-container-high/40">
              <h3 className="font-headline font-bold text-sm text-on-surface">
                {t.createArticleWizard || "Create Article Wizard"}
              </h3>
              <button onClick={() => setShowCreatePostModal(false)} className="text-on-surface-variant hover:text-on-surface cursor-pointer">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleCreatePost}>
              <div className="p-6 space-y-4 text-xs">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
                    {t.englishTitleLabel || "English Title *"}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 5 Tips for Smarter Home Security"
                    value={titleEn}
                    onChange={(e) => {
                      setTitleEn(e.target.value);
                      if (!slug) {
                        setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, "-"));
                      }
                    }}
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
                    {t.pageSlugLabel || "Slug *"}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. smart-home-security-tips"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none font-mono text-left"
                    dir="ltr"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
                    {t.articleCategoryCol || "Category *"}
                  </label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none font-semibold"
                  >
                    <option value="" disabled>{t.selectCategoryPrompt || "Select Category"}</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="px-6 py-4 border-t border-outline-variant bg-surface-container-high/40 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreatePostModal(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold hover:bg-secondary/40 text-on-surface transition-colors cursor-pointer bg-secondary"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  disabled={creatingPost || !categoryId}
                  className="bg-primary hover:bg-primary-hover text-on-primary text-xs font-semibold px-4 py-2 rounded-lg transition-colors cursor-pointer flex items-center gap-1 shadow-sm disabled:opacity-50"
                >
                  {creatingPost ? t.creating : t.saveAndContinue}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

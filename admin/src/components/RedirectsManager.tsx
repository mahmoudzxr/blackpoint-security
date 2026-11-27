"use client";

import React, { useState, useEffect } from "react";
import { adminFetch } from "@/lib/api";
import { useLanguage } from "@/lib/LanguageContext";

interface RedirectRule {
  id: string;
  sourcePath: string;
  targetPath: string;
  statusCode: number;
  isEnabled: boolean;
  createdAt: string;
}

interface ProductTranslation {
  name: string;
}

interface Product {
  id: string;
  slug: string;
  translations: Record<string, ProductTranslation>;
}

export default function RedirectsManager() {
  const { locale, t } = useLanguage();
  const [rules, setRules] = useState<RedirectRule[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form states
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedRule, setSelectedRule] = useState<RedirectRule | null>(null);
  const [sourcePath, setSourcePath] = useState("");
  const [targetPath, setTargetPath] = useState("");
  const [statusCode, setStatusCode] = useState(301);
  const [isEnabled, setIsEnabled] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchRules = async () => {
    setLoading(true);
    try {
      const res = await adminFetch("http://localhost:5000/v1/admin/redirects");
      if (res.ok) {
        const body = await res.json();
        setRules(body.data ?? body);
      } else {
        setError(t.failedLoadingRedirects || "Failed to fetch redirect rules from NestJS.");
      }
    } catch (err) {
      setError(t.unableConnectApi || "Unable to connect to NestJS API.");
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await adminFetch("http://localhost:5000/v1/admin/products");
      if (res.ok) {
        const body = await res.json();
        setProducts(body.data ?? body);
      }
    } catch (err) {
      console.error("Failed to fetch products for redirect helper", err);
    }
  };

  useEffect(() => {
    fetchRules();
    fetchProducts();
  }, []);

  const handleOpenAdd = () => {
    setSelectedRule(null);
    setSourcePath("");
    setTargetPath("");
    setStatusCode(301);
    setIsEnabled(true);
    setShowAddModal(true);
  };

  const handleOpenEdit = (rule: RedirectRule) => {
    setSelectedRule(rule);
    setSourcePath(rule.sourcePath);
    setTargetPath(rule.targetPath);
    setStatusCode(rule.statusCode);
    setIsEnabled(rule.isEnabled);
    setShowAddModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourcePath || !targetPath) {
      alert("Source and target paths are required.");
      return;
    }
    setSaving(true);

    const payload = {
      sourcePath: sourcePath.startsWith("/") ? sourcePath : `/${sourcePath}`,
      targetPath,
      statusCode: Number(statusCode),
      isEnabled,
    };

    try {
      const url = selectedRule
        ? `http://localhost:5000/v1/admin/redirects/${selectedRule.id}`
        : "http://localhost:5000/v1/admin/redirects";
      const method = selectedRule ? "PATCH" : "POST";

      const res = await adminFetch(url, {
        method,
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setShowAddModal(false);
        fetchRules();
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(errData.message || "Failed to save redirect rule.");
      }
    } catch (err) {
      alert("Error contacting NestJS API.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(locale === "ar" ? "هل أنت متأكد من حذف قاعدة التوجيه هذه؟" : "Are you sure you want to delete this redirect rule?")) return;
    try {
      const res = await adminFetch(`http://localhost:5000/v1/admin/redirects/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        fetchRules();
      } else {
        alert("Failed to delete redirect rule.");
      }
    } catch (err) {
      alert("Error contacting NestJS API.");
    }
  };

  const filteredRules = rules.filter(
    (o) =>
      o.sourcePath.toLowerCase().includes(sourcePath.toLowerCase()) ||
      o.targetPath.toLowerCase().includes(targetPath.toLowerCase())
  );

  return (
    <div className="space-y-6" dir={locale === "ar" ? "rtl" : "ltr"}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold font-headline text-on-surface text-secondary-container">{t.redirectsTitle}</h2>
          <p className="text-xs text-on-surface-variant font-light mt-1">
            {t.redirectsSubtitle}
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="bg-primary hover:bg-primary-hover text-on-primary text-xs font-semibold px-4 py-2.5 rounded-lg flex items-center gap-2 cursor-pointer transition-colors shadow-sm"
        >
          <span className="material-symbols-outlined text-sm">add</span>
          {t.addRedirectBtn}
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-yellow-500/20 bg-yellow-500/5 text-yellow-400 text-xs">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-20 text-on-surface-variant font-light text-sm">
          {t.loadingRedirects}
        </div>
      ) : rules.length === 0 ? (
        <div className="border border-outline-variant bg-surface-container-low/40 rounded-2xl p-12 text-center">
          <span className="material-symbols-outlined text-4xl text-on-surface-variant mb-3">alt_route</span>
          <h3 className="text-sm font-semibold text-on-surface">
            {locale === "ar" ? "لا توجد قواعد توجيه" : "No Redirect Rules"}
          </h3>
          <p className="text-xs text-on-surface-variant mt-1 max-w-sm mx-auto">
            {locale === "ar" 
              ? "يمكنك إنشاء توجيهات 301 دائمة أو 302 مؤقتة هنا." 
              : "You can create permanent 301 or temporary 302 redirects here."}
          </p>
        </div>
      ) : (
        <div className="border border-outline-variant bg-surface-container-low/30 rounded-2xl overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant bg-surface-container-high/40 text-[11px] font-bold text-on-surface-variant tracking-wider uppercase">
                <th className="px-6 py-4">{t.colSourcePath}</th>
                <th className="px-6 py-4">{t.colTargetPath}</th>
                <th className="px-6 py-4">{t.colStatusCode}</th>
                <th className="px-6 py-4">{t.colRuleStatus}</th>
                <th className="px-6 py-4">{t.colPageCreated}</th>
                <th className="px-6 py-4 text-right">{t.colActions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/60 text-xs">
              {rules.map((rule) => (
                <tr key={rule.id} className="hover:bg-surface-container-high/20 transition-colors">
                  <td className="px-6 py-4 font-mono text-on-surface font-semibold">
                    {rule.sourcePath}
                  </td>
                  <td className="px-6 py-4 font-mono text-on-surface-variant">
                    {rule.targetPath}
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-bold text-primary">{rule.statusCode}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        rule.isEnabled
                          ? "bg-green-500/10 text-green-400"
                          : "bg-red-500/10 text-red-400"
                      }`}
                    >
                      {rule.isEnabled 
                        ? (locale === "ar" ? "نشط" : "Active") 
                        : (locale === "ar" ? "معطل" : "Disabled")}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-on-surface-variant/80">
                    {new Date(rule.createdAt).toLocaleDateString()}
                  </td>
                  <td className={`px-6 py-4 text-right space-x-1.5 ${locale === "ar" ? "space-x-reverse" : ""}`}>
                    <button
                      onClick={() => handleOpenEdit(rule)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-outline-variant hover:border-primary text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[14px]">edit</span>
                      {t.actionEdit}
                    </button>
                    <button
                      onClick={() => handleDelete(rule.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-outline-variant hover:border-red-500 text-on-surface-variant hover:text-red-400 transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[14px]">delete</span>
                      {t.actionDelete}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-surface border border-outline-variant w-full max-w-md rounded-2xl shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-outline-variant flex justify-between items-center bg-surface-container-high/40">
              <h3 className="font-headline font-bold text-sm text-on-surface">
                {selectedRule ? t.editRedirectTitle : t.createRedirectTitle}
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleSave}>
              <div className="p-6 space-y-4">
                {/* Product Redirect Helper */}
                <div className="p-3 border border-outline-variant bg-surface-container-low/30 rounded-xl space-y-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-primary">
                    <span className="material-symbols-outlined text-sm">auto_awesome</span>
                    {t.productHelperTitle}
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-on-surface-variant mb-1 uppercase">
                        {t.oldProductSelect}
                      </label>
                      <select
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val) {
                            setSourcePath(`/products/${val}`);
                          }
                        }}
                        className="w-full bg-secondary border border-outline-variant rounded-lg px-2 py-1.5 text-[11px] text-on-surface focus:outline-none focus:border-primary"
                        defaultValue=""
                      >
                        <option value="">-- {locale === "ar" ? "اختر" : "Select"} --</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.slug}>
                            {(p.translations as any)?.[locale]?.name || p.slug}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-on-surface-variant mb-1 uppercase">
                        {t.newProductSelect}
                      </label>
                      <select
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val) {
                            setTargetPath(`/${locale}/products/${val}`);
                          }
                        }}
                        className="w-full bg-secondary border border-outline-variant rounded-lg px-2 py-1.5 text-[11px] text-on-surface focus:outline-none focus:border-primary"
                        defaultValue=""
                      >
                        <option value="">-- {locale === "ar" ? "اختر" : "Select"} --</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.slug}>
                            {(p.translations as any)?.[locale]?.name || p.slug}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <p className="text-[9px] text-on-surface-variant/80 font-light leading-normal">
                    {locale === "ar" 
                      ? "تحديد المنتجات أعلاه سيقوم تلقائياً بتعبئة مسارات المصدر والهدف أدناه. لا يزال بإمكانك تحريرها يدوياً." 
                      : "Selecting products above will auto-populate the Source and Target path fields below. You can still manually edit them."}
                  </p>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
                    {t.sourcePathLabel} *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. /old-camera-system"
                    value={sourcePath}
                    onChange={(e) => setSourcePath(e.target.value)}
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none font-mono text-left"
                    dir="ltr"
                  />
                  <p className="text-[10px] text-on-surface-variant mt-1">
                    {locale === "ar" ? "يجب أن يبدأ بشرطة مائلة `/`." : "Must start with a slash `/`."}
                  </p>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
                    {t.targetPathLabel} *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. /products/cc-900-poe-ip-camera"
                    value={targetPath}
                    onChange={(e) => setTargetPath(e.target.value)}
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none font-mono text-left"
                    dir="ltr"
                  />
                  <p className="text-[10px] text-on-surface-variant mt-1">
                    {locale === "ar" ? "مسار نسبي أو رابط خارجي كامل." : "Relative path or fully qualified external URL."}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
                      {t.redirectTypeLabel}
                    </label>
                    <select
                      value={statusCode}
                      onChange={(e) => setStatusCode(Number(e.target.value))}
                      className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
                    >
                      <option value={301}>{t.permanent301 || "301 (Permanent)"}</option>
                      <option value={302}>{t.temporary302 || "302 (Temporary)"}</option>
                    </select>
                  </div>
                  <div className="flex flex-col justify-end pb-1">
                    <label className="flex items-center gap-2 text-xs text-on-surface font-semibold select-none cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isEnabled}
                        onChange={(e) => setIsEnabled(e.target.checked)}
                        className="w-4 h-4 rounded border-outline-variant bg-secondary text-primary focus:ring-0 cursor-pointer"
                      />
                      {t.ruleEnabledLabel}
                    </label>
                  </div>
                </div>
              </div>
              <div className="px-6 py-4 border-t border-outline-variant bg-surface-container-high/40 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold hover:bg-secondary/40 text-on-surface transition-colors cursor-pointer"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-primary hover:bg-primary-hover text-on-primary text-xs font-semibold px-4 py-2 rounded-lg transition-colors cursor-pointer shadow-sm"
                >
                  {saving ? t.saving : t.saveRuleBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

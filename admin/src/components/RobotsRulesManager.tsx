"use client";

import React, { useState, useEffect } from "react";
import { adminFetch, STOREFRONT_BASE_URL } from "@/lib/api";
import { useLanguage } from "@/lib/LanguageContext";

interface RobotsRule {
  id: string;
  userAgent: string;
  ruleType: string; // "allow" | "disallow"
  path: string;
  sortOrder: number;
  isEnabled: boolean;
  createdAt: string;
}

export default function RobotsRulesManager() {
  const { locale, t } = useLanguage();
  const [rules, setRules] = useState<RobotsRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form states
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedRule, setSelectedRule] = useState<RobotsRule | null>(null);
  const [userAgent, setUserAgent] = useState("*");
  const [ruleType, setRuleType] = useState("disallow");
  const [path, setPath] = useState("/");
  const [sortOrder, setSortOrder] = useState(0);
  const [isEnabled, setIsEnabled] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchRules = async () => {
    setLoading(true);
    try {
      const res = await adminFetch("http://localhost:5000/v1/admin/robots");
      if (res.ok) {
        const body = await res.json();
        const data = body.data ?? body;
        setRules(data.sort((a: any, b: any) => a.sortOrder - b.sortOrder));
      } else {
        setError(t.failedLoadingRobots || "Failed loading crawler rules from NestJS.");
      }
    } catch (err) {
      setError(t.unableConnectApi || "Unable to connect to NestJS API.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRules();
  }, []);

  const handleOpenAdd = () => {
    setSelectedRule(null);
    setUserAgent("*");
    setRuleType("disallow");
    setPath("/");
    setSortOrder(rules.length);
    setIsEnabled(true);
    setShowAddModal(true);
  };

  const handleOpenEdit = (rule: RobotsRule) => {
    setSelectedRule(rule);
    setUserAgent(rule.userAgent);
    setRuleType(rule.ruleType);
    setPath(rule.path);
    setSortOrder(rule.sortOrder);
    setIsEnabled(rule.isEnabled);
    setShowAddModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userAgent || !path) {
      alert("User Agent and path are required.");
      return;
    }
    setSaving(true);

    const payload = {
      userAgent,
      ruleType,
      path,
      sortOrder: Number(sortOrder),
      isEnabled,
    };

    try {
      const url = selectedRule
        ? `http://localhost:5000/v1/admin/robots/${selectedRule.id}`
        : "http://localhost:5000/v1/admin/robots";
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
        alert(errData.message || "Failed to save robots rule.");
      }
    } catch (err) {
      alert("Error contacting NestJS API.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(locale === "ar" ? "هل أنت متأكد من حذف قاعدة الزحف هذه؟" : "Are you sure you want to delete this crawler rule?")) return;
    try {
      const res = await adminFetch(`http://localhost:5000/v1/admin/robots/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        fetchRules();
      } else {
        alert("Failed to delete rule.");
      }
    } catch (err) {
      alert("Error contacting NestJS API.");
    }
  };

  return (
    <div className="space-y-6" dir={locale === "ar" ? "rtl" : "ltr"}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold font-headline text-on-surface text-secondary-container">{t.robotsTitle}</h2>
          <p className="text-xs text-on-surface-variant font-light mt-1">
            {t.robotsSubtitle}
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="bg-primary hover:bg-primary-hover text-on-primary text-xs font-semibold px-4 py-2.5 rounded-lg flex items-center gap-2 cursor-pointer transition-colors shadow-sm"
        >
          <span className="material-symbols-outlined text-sm">add</span>
          {t.addRobotsRuleBtn}
        </button>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="border border-outline-variant bg-surface-container-low/20 p-4 rounded-xl flex items-center justify-between text-xs">
          <div>
            <span className="font-bold text-on-surface block">
              {locale === "ar" ? "ملف Robots.txt" : "Robots.txt File"}
            </span>
            <span className="text-[10px] text-on-surface-variant font-light mt-0.5 block">
              {locale === "ar" ? "إنشاء كتل السماح والمنع ديناميكياً لعناكب البحث." : "Generates Allow/Disallow rule blocks dynamically for crawlers."}
            </span>
          </div>
          <a
            href={`${STOREFRONT_BASE_URL}/robots.txt`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] font-bold text-primary hover:underline flex items-center gap-1"
          >
            {t.openRobotsTxt}
            <span className="material-symbols-outlined text-[12px]">open_in_new</span>
          </a>
        </div>
        <div className="border border-outline-variant bg-surface-container-low/20 p-4 rounded-xl flex items-center justify-between text-xs">
          <div>
            <span className="font-bold text-on-surface block">
              {locale === "ar" ? "خريطة الموقع XML الديناميكية" : "Dynamic XML Sitemap"}
            </span>
            <span className="text-[10px] text-on-surface-variant font-light mt-0.5 block">
              {locale === "ar" ? "يسرد جميع الصفحات والمقالات والفئات والمنتجات المنشورة." : "Lists all published pages, articles, categories, and products."}
            </span>
          </div>
          <a
            href={`${STOREFRONT_BASE_URL}/sitemap.xml`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] font-bold text-primary hover:underline flex items-center gap-1"
          >
            {t.openSitemapXml}
            <span className="material-symbols-outlined text-[12px]">open_in_new</span>
          </a>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-yellow-500/20 bg-yellow-500/5 text-yellow-400 text-xs">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-20 text-on-surface-variant font-light text-sm">
          {t.loadingRobots}
        </div>
      ) : rules.length === 0 ? (
        <div className="border border-outline-variant bg-surface-container-low/40 rounded-2xl p-12 text-center text-xs">
          <span className="material-symbols-outlined text-4xl text-on-surface-variant mb-3">smart_toy</span>
          <h3 className="text-sm font-semibold text-on-surface">
            {locale === "ar" ? "لم يتم تكوين قواعد بعد" : "No Rules Configured"}
          </h3>
          <p className="text-xs text-on-surface-variant mt-1 max-w-sm mx-auto">
            {locale === "ar"
              ? "يسمح ملف Robots.txt حالياً لجميع عناكب البحث بالوصول لكل شيء افتراضياً. أضف قاعدة لتقييد الوصول."
              : "Robots.txt currently allows all crawlers to access everything by default. Add a rule to restrict paths."}
          </p>
        </div>
      ) : (
        <div className="border border-outline-variant bg-surface-container-low/30 rounded-2xl overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant bg-surface-container-high/40 text-[11px] font-bold text-on-surface-variant tracking-wider uppercase">
                <th className="px-6 py-4">{t.sortOrder}</th>
                <th className="px-6 py-4">{t.colUserAgent}</th>
                <th className="px-6 py-4">{t.colRuleType}</th>
                <th className="px-6 py-4">{t.pathPatternLabel || "Path Pattern"}</th>
                <th className="px-6 py-4">{t.colRuleStatus}</th>
                <th className="px-6 py-4 text-right">{t.colActions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/60 text-xs">
              {rules.map((rule) => (
                <tr key={rule.id} className="hover:bg-surface-container-high/20 transition-colors">
                  <td className="px-6 py-4 font-bold text-on-surface-variant font-mono">
                    {rule.sortOrder}
                  </td>
                  <td className="px-6 py-4 font-semibold text-on-surface font-mono">
                    {rule.userAgent}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        rule.ruleType === "allow"
                          ? "bg-green-500/10 text-green-400"
                          : "bg-red-500/10 text-red-400"
                      }`}
                    >
                      {rule.ruleType === "allow" ? t.allowOpt : t.disallowOpt}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-mono text-on-surface-variant text-left" dir="ltr">
                    {rule.path}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        rule.isEnabled
                          ? "bg-green-500/10 text-green-400"
                          : "bg-on-surface-variant/15 text-on-surface-variant"
                      }`}
                    >
                      {rule.isEnabled 
                        ? (locale === "ar" ? "نشط" : "Active") 
                        : (locale === "ar" ? "معطل" : "Disabled")}
                    </span>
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

      {/* Add/Edit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-surface border border-outline-variant w-full max-w-md rounded-2xl shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-outline-variant flex justify-between items-center bg-surface-container-high/40">
              <h3 className="font-headline font-bold text-sm text-on-surface">
                {selectedRule ? t.editRobotsTitle : t.createRobotsTitle}
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-on-surface-variant hover:text-on-surface cursor-pointer">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleSave}>
              <div className="p-6 space-y-4 text-xs">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
                    {t.userAgentLabel} *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. * (all crawlers) or Googlebot"
                    value={userAgent}
                    onChange={(e) => setUserAgent(e.target.value)}
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none font-mono text-left"
                    dir="ltr"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
                    {t.ruleTypeLabel}
                  </label>
                  <select
                    value={ruleType}
                    onChange={(e) => setRuleType(e.target.value)}
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none font-semibold"
                  >
                    <option value="disallow">{t.disallowOpt}</option>
                    <option value="allow">{t.allowOpt}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
                    {t.pathPatternLabel} *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. /admin or /checkout/"
                    value={path}
                    onChange={(e) => setPath(e.target.value)}
                    className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none font-mono text-left"
                    dir="ltr"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
                      {t.sortOrder}
                    </label>
                    <input
                      type="number"
                      value={sortOrder}
                      onChange={(e) => setSortOrder(Number(e.target.value))}
                      className="w-full bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary"
                    />
                  </div>
                  <div className="flex flex-col justify-end pb-1.5">
                    <label className="flex items-center gap-2 text-xs text-on-surface font-semibold select-none cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isEnabled}
                        onChange={(e) => setIsEnabled(e.target.checked)}
                        className="w-4 h-4 rounded border-outline-variant bg-secondary text-primary cursor-pointer"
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
                  {saving ? t.saving : t.saveRobotsRuleBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

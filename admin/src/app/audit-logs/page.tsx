"use client";

import React, { useState, useEffect } from "react";
import { useLanguage } from "@/lib/LanguageContext";
import { adminFetch } from "@/lib/api";

interface AuditLog {
  id: string;
  actorAdminId: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  beforeData: any;
  afterData: any;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
  actorAdmin?: {
    id: string;
    email: string;
  } | null;
}

export default function AuditLogsPage() {
  const { locale, t } = useLanguage();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [page, setPage] = useState(1);
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  
  const pageSize = 15;

  useEffect(() => {
    const fetchLogs = async () => {
      setLoading(true);
      setErrorMsg("");
      try {
        const skip = (page - 1) * pageSize;
        const res = await adminFetch(
          `http://localhost:5000/v1/admin/audit-logs?skip=${skip}&take=${pageSize}`
        );
        if (res.ok) {
          const body = await res.json();
          setLogs(body.data?.data || body.data || []);
          setTotal(body.data?.total || body.total || 0);
        } else {
          setErrorMsg(locale === "ar" ? "فشل تحميل سجلات التدقيق." : "Failed loading audit logs.");
        }
      } catch (err) {
        setErrorMsg(
          locale === "ar"
            ? "تعذر الاتصال بالخادم الرئيسي (منفذ 5000)."
            : "Unable to connect to NestJS API (port 5000)."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
  }, [page, locale]);

  const totalPages = Math.ceil(total / pageSize) || 1;

  // Formatting date helper
  const formatDate = (dateString: string) => {
    try {
      const options: Intl.DateTimeFormatOptions = {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      };
      return new Date(dateString).toLocaleDateString(
        locale === "ar" ? "ar-EG" : "en-US",
        options
      );
    } catch (e) {
      return dateString;
    }
  };

  // Helper to color-code action types
  const getActionBadgeColor = (action: string) => {
    const act = action.toLowerCase();
    if (act.includes("create") || act.includes("register") || act.includes("upload")) {
      return "bg-green-500/10 text-green-400 border border-green-500/20";
    }
    if (act.includes("update") || act.includes("edit") || act.includes("change")) {
      return "bg-blue-500/10 text-blue-400 border border-blue-500/20";
    }
    if (act.includes("delete") || act.includes("remove")) {
      return "bg-red-500/10 text-red-400 border border-red-500/20";
    }
    return "bg-on-surface/5 text-on-surface-variant border border-outline-variant/30";
  };

  return (
    <div className="space-y-6" dir={locale === "ar" ? "rtl" : "ltr"}>
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold font-headline text-on-surface">
            {locale === "ar" ? "سجلات العمليات والمراجعة" : "Audit & Activity Logs"}
          </h2>
          <p className="text-sm text-on-surface-variant font-light mt-1">
            {locale === "ar"
              ? "مراقبة العمليات التشغيلية وتعديلات قواعد البيانات التي يقوم بها المشرفون."
              : "Monitor administrative actions, database modifications, and login events."}
          </p>
        </div>
      </div>

      {/* Main Grid: Table & Drawer */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Table Panel */}
        <div className={`flex-1 w-full border border-outline-variant rounded-2xl bg-surface-container-high/20 p-6 space-y-4 transition-all duration-300 ${selectedLog ? "lg:w-7/12" : "w-full"}`}>
          {errorMsg && (
            <div className="border border-red-500/30 bg-red-500/10 text-red-400 p-4 rounded-xl text-xs flex items-center gap-2 animate-pulse">
              <span className="material-symbols-outlined">warning</span>
              {errorMsg}
            </div>
          )}

          {loading ? (
            <div className="py-12 text-center text-xs text-on-surface-variant/75 flex flex-col items-center justify-center gap-2">
              <span className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></span>
              {locale === "ar" ? "جاري تحميل السجلات..." : "Loading activity logs..."}
            </div>
          ) : logs.length === 0 ? (
            <div className="text-center py-12 rounded-xl border border-outline-variant/40 bg-secondary/10 text-xs text-on-surface-variant italic">
              {locale === "ar" ? "لا توجد سجلات عمليات متوفرة حالياً." : "No activity logs available."}
            </div>
          ) : (
            <div className="space-y-4">
              {/* Responsive List / Table */}
              <div className="overflow-x-auto border border-outline-variant rounded-xl bg-surface-container-low/40">
                <table className="w-full text-left rtl:text-right border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-outline-variant/60 bg-secondary/20 text-on-surface-variant font-semibold">
                      <th className="px-4 py-3">{locale === "ar" ? "التاريخ والوقت" : "Date & Time"}</th>
                      <th className="px-4 py-3">{locale === "ar" ? "العملية" : "Action"}</th>
                      <th className="px-4 py-3">{locale === "ar" ? "المشرف" : "Actor / Admin"}</th>
                      <th className="px-4 py-3">{locale === "ar" ? "عنوان IP" : "IP Address"}</th>
                      <th className="px-4 py-3 text-center">{locale === "ar" ? "التفاصيل" : "Details"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/40 text-on-surface">
                    {logs.map((log) => (
                      <tr 
                        key={log.id} 
                        className={`hover:bg-secondary/25 transition-colors ${selectedLog?.id === log.id ? "bg-primary/5 font-semibold text-primary" : ""}`}
                      >
                        <td className="px-4 py-3 whitespace-nowrap font-mono text-[10px] text-on-surface-variant">
                          {formatDate(log.createdAt)}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-0.5 rounded-full text-[9px] font-medium uppercase ${getActionBadgeColor(log.action)}`}>
                            {log.action}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          {log.actorAdmin ? log.actorAdmin.email : (
                            <span className="text-on-surface-variant font-light italic">{t.guestLabel || "Guest"}</span>
                          )}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap font-mono text-[10px] text-on-surface-variant">
                          {log.ipAddress || "—"}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button
                            onClick={() => setSelectedLog(log)}
                            className="inline-flex items-center justify-center p-1 rounded hover:bg-primary/10 hover:text-primary transition-all text-on-surface-variant cursor-pointer"
                            title={locale === "ar" ? "عرض التفاصيل الكاملة" : "View Full Details"}
                          >
                            <span className="material-symbols-outlined text-sm">visibility</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination controls */}
              <div className="flex justify-between items-center text-xs text-on-surface-variant pt-2">
                <span>
                  {locale === "ar"
                    ? `صفحة ${page} من ${totalPages} (إجمالي ${total} سجل)`
                    : `Page ${page} of ${totalPages} (${total} total logs)`}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage(p => Math.max(p - 1, 1))}
                    disabled={page === 1}
                    className="px-3 py-1.5 rounded-lg border border-outline-variant hover:border-primary disabled:opacity-40 disabled:hover:border-outline-variant cursor-pointer disabled:cursor-not-allowed text-on-surface transition-colors"
                  >
                    {locale === "ar" ? "السابق" : "Previous"}
                  </button>
                  <button
                    onClick={() => setPage(p => Math.min(p + 1, totalPages))}
                    disabled={page === totalPages}
                    className="px-3 py-1.5 rounded-lg border border-outline-variant hover:border-primary disabled:opacity-40 disabled:hover:border-outline-variant cursor-pointer disabled:cursor-not-allowed text-on-surface transition-colors"
                  >
                    {locale === "ar" ? "التالي" : "Next"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Audit Details Panel (Side Drawer) */}
        {selectedLog && (
          <div className="w-full lg:w-5/12 border border-outline-variant rounded-2xl bg-surface-container-high/40 backdrop-blur-md p-6 space-y-6 animate-in slide-in-from-right duration-300 shadow-xl flex flex-col lg:sticky lg:top-6">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-outline-variant pb-4">
              <div>
                <h3 className="font-headline font-bold text-sm text-on-surface uppercase tracking-wider">
                  {locale === "ar" ? "تفاصيل سجل العمليات" : "Activity Log Details"}
                </h3>
                <p className="text-[9px] text-on-surface-variant font-mono mt-0.5 truncate">
                  Log ID: {selectedLog.id}
                </p>
              </div>
              <button
                onClick={() => setSelectedLog(null)}
                className="w-8 h-8 rounded-lg flex items-center justify-center border border-outline-variant hover:border-primary hover:text-primary transition-colors cursor-pointer text-on-surface"
              >
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            </div>

            {/* Meta info list */}
            <div className="space-y-3 text-xs bg-secondary/15 p-4 rounded-xl border border-outline-variant/40">
              <div className="flex justify-between items-center">
                <span className="text-on-surface-variant font-medium">{locale === "ar" ? "العملية:" : "Action:"}</span>
                <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${getActionBadgeColor(selectedLog.action)}`}>
                  {selectedLog.action}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-on-surface-variant font-medium">{locale === "ar" ? "المشرف:" : "Actor Email:"}</span>
                <span className="text-on-surface font-mono">{selectedLog.actorAdmin?.email || "Guest"}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-on-surface-variant font-medium">{locale === "ar" ? "نوع الكيان:" : "Entity Type:"}</span>
                <span className="text-on-surface">{selectedLog.entityType || "—"}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-on-surface-variant font-medium">{locale === "ar" ? "معرف الكيان:" : "Entity ID:"}</span>
                <span className="text-on-surface font-mono text-[10px]">{selectedLog.entityId || "—"}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-on-surface-variant font-medium">{locale === "ar" ? "عنوان IP:" : "IP Address:"}</span>
                <span className="text-on-surface font-mono">{selectedLog.ipAddress || "—"}</span>
              </div>
              <div className="flex justify-between flex-col gap-1">
                <span className="text-on-surface-variant font-medium">{locale === "ar" ? "المتصفح / النظام:" : "User Agent:"}</span>
                <span className="text-on-surface-variant font-light text-[10px] leading-relaxed break-all bg-secondary/30 p-2 rounded border border-outline-variant/20">
                  {selectedLog.userAgent || "—"}
                </span>
              </div>
            </div>

            {/* Diffs Panel */}
            <div className="space-y-4">
              {/* Before Data */}
              {selectedLog.beforeData && Object.keys(selectedLog.beforeData).length > 0 && (
                <div className="space-y-1">
                  <span className="text-[10px] uppercase tracking-wider text-on-surface-variant font-bold block">
                    {locale === "ar" ? "البيانات قبل التعديل (Before)" : "Before State"}
                  </span>
                  <pre className="text-[10px] font-mono p-3 bg-secondary/30 rounded-xl border border-outline-variant/30 text-red-400 overflow-x-auto max-h-40 overflow-y-auto">
                    {JSON.stringify(selectedLog.beforeData, null, 2)}
                  </pre>
                </div>
              )}

              {/* After Data */}
              {selectedLog.afterData && Object.keys(selectedLog.afterData).length > 0 && (
                <div className="space-y-1">
                  <span className="text-[10px] uppercase tracking-wider text-on-surface-variant font-bold block">
                    {locale === "ar" ? "البيانات بعد التعديل (After)" : "After State"}
                  </span>
                  <pre className="text-[10px] font-mono p-3 bg-secondary/30 rounded-xl border border-outline-variant/30 text-green-400 overflow-x-auto max-h-40 overflow-y-auto">
                    {JSON.stringify(selectedLog.afterData, null, 2)}
                  </pre>
                </div>
              )}

              {(!selectedLog.beforeData || Object.keys(selectedLog.beforeData).length === 0) &&
               (!selectedLog.afterData || Object.keys(selectedLog.afterData).length === 0) && (
                <div className="text-center py-6 rounded-xl border border-outline-variant bg-secondary/15 text-[10px] text-on-surface-variant italic">
                  {locale === "ar" ? "لا توجد تعديلات بيانات مسجلة لهذه العملية." : "No data changes captured for this event."}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

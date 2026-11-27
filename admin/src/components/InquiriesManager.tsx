"use client";

import React, { useState, useEffect } from "react";
import { adminFetch, API_BASE_URL } from "@/lib/api";
import { useLanguage } from "@/lib/LanguageContext";

interface Inquiry {
  id: string;
  type: "contact" | "solution" | "quote" | string;
  name: string;
  email: string;
  phone: string;
  subject?: string;
  message?: string;
  status?: "new" | "in_progress" | "responded" | "closed" | string;
  category?: string;
  companyName?: string;
  productId?: string;
  productName?: string;
  quantity?: number;
  adminNotes?: string;
  details?: any;
  createdAt: string;
}

export default function InquiriesManager() {
  const { locale } = useLanguage();
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [filterType, setFilterType] = useState<"all" | "contact" | "quote" | "solution">("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [notesDraft, setNotesDraft] = useState("");

  const fetchInquiries = async () => {
    setLoading(true);
    try {
      const res = await adminFetch(`${API_BASE_URL}/v1/admin/contact-messages`);
      if (res.ok) {
        const body = await res.json();
        const list: Inquiry[] = body.data ?? body;
        setInquiries(list);
        if (selectedInquiry) {
          const updated = list.find((i) => i.id === selectedInquiry.id);
          if (updated) {
            setSelectedInquiry(updated);
            setNotesDraft(updated.adminNotes || "");
          }
        }
      } else {
        setError(
          locale === "ar"
            ? "فشل تحميل الرسائل والاستفسارات من الخادم."
            : "Failed to load inquiries from NestJS API."
        );
      }
    } catch {
      setError(locale === "ar" ? "تعذر الاتصال بالخادم." : "Unable to connect to NestJS API.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInquiries();
  }, []);

  const handleSelectInquiry = (inq: Inquiry) => {
    setSelectedInquiry(inq);
    setNotesDraft(inq.adminNotes || "");
  };

  const handleUpdateInquiry = async (id: string, status: string, adminNotes?: string) => {
    setUpdatingStatus(true);
    try {
      const res = await adminFetch(`${API_BASE_URL}/v1/admin/contact-messages/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, adminNotes }),
      });
      if (res.ok) {
        await fetchInquiries();
      } else {
        alert(locale === "ar" ? "فشل تحديث حالة الرسالة." : "Failed to update inquiry status.");
      }
    } catch {
      alert(locale === "ar" ? "خطأ في الاتصال بالخادم." : "Error contacting API.");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (
      !window.confirm(
        locale === "ar"
          ? "هل أنت متأكد من حذف هذه الرسالة؟"
          : "Are you sure you want to delete this message?"
      )
    ) {
      return;
    }
    setDeletingId(id);
    try {
      const res = await adminFetch(`${API_BASE_URL}/v1/admin/contact-messages/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        if (selectedInquiry?.id === id) {
          setSelectedInquiry(null);
        }
        fetchInquiries();
      } else {
        alert(locale === "ar" ? "فشل حذف الرسالة." : "Failed to delete message.");
      }
    } catch {
      alert(locale === "ar" ? "خطأ في الاتصال بالخادم." : "Error contacting API.");
    } finally {
      setDeletingId(null);
    }
  };

  const filteredInquiries = inquiries.filter((inq) => {
    const matchesType =
      filterType === "all" ||
      inq.type === filterType ||
      (filterType === "quote" && (inq.type === "quote" || inq.category === "Quote Request"));
    const matchesStatus = filterStatus === "all" || (inq.status || "new") === filterStatus;
    return matchesType && matchesStatus;
  });

  const getStatusBadge = (status?: string) => {
    const s = status || "new";
    if (s === "responded") {
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    }
    if (s === "in_progress") {
      return "bg-amber-50 text-amber-700 border-amber-200";
    }
    if (s === "closed") {
      return "bg-slate-100 text-slate-600 border-slate-200";
    }
    return "bg-sky-50 text-sky-700 border-sky-200";
  };

  const getTypeBadge = (type: string) => {
    if (type === "quote") {
      return {
        cls: "bg-amber-50 text-amber-700 border-amber-200",
        label: locale === "ar" ? "طلب عرض سعر" : "Quote Request",
      };
    }
    if (type === "solution") {
      return {
        cls: "bg-sky-50 text-sky-700 border-sky-200",
        label: locale === "ar" ? "تصميم نظام" : "System Consultation",
      };
    }
    return {
      cls: "bg-indigo-50 text-indigo-700 border-indigo-200",
      label: locale === "ar" ? "اتصل بنا" : "Contact Inquiry",
    };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-outline-variant pb-5">
        <div>
          <h2 className="text-xl font-headline font-bold text-on-surface">
            {locale === "ar"
              ? "الرسائل وطلبات عروض الأسعار والاستشارات"
              : "Customer Inquiries, Quote Requests & Consultations"}
          </h2>
          <p className="text-xs text-on-surface-variant mt-1">
            {locale === "ar"
              ? "متابعة طلبات عروض الأسعار واستشارات الأنظمة الأمنية ورسائل العملاء."
              : "View and manage customer inquiries, quote requests, and security system consultations."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(["all", "contact", "quote", "solution"] as const).map((typeOpt) => (
            <button
              key={typeOpt}
              onClick={() => setFilterType(typeOpt)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                filterType === typeOpt
                  ? "bg-primary text-white shadow-sm"
                  : "bg-white border border-outline-variant text-on-surface hover:bg-secondary"
              }`}
            >
              {typeOpt === "all"
                ? locale === "ar"
                  ? "الكل"
                  : "All Types"
                : typeOpt === "contact"
                ? locale === "ar"
                  ? "رسائل التواصل"
                  : "Contact"
                : typeOpt === "quote"
                ? locale === "ar"
                  ? "طلبات عروض الأسعار"
                  : "Quote Requests"
                : locale === "ar"
                ? "تصميم الأنظمة"
                : "System Design"}
            </button>
          ))}

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-white border border-outline-variant rounded-lg px-3 py-1.5 text-xs font-semibold text-on-surface focus:border-primary focus:outline-none"
          >
            <option value="all">{locale === "ar" ? "كل الحالات" : "All Statuses"}</option>
            <option value="new">{locale === "ar" ? "جديد" : "New"}</option>
            <option value="in_progress">{locale === "ar" ? "قيد المتابعة" : "In Progress"}</option>
            <option value="responded">{locale === "ar" ? "تم الرد" : "Responded"}</option>
            <option value="closed">{locale === "ar" ? "مغلق" : "Closed"}</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-red-200 bg-red-50 text-xs font-semibold text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Side: List of Messages */}
        <div className="lg:col-span-5 space-y-4">
          <div className="border border-outline-variant rounded-2xl bg-white shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-outline-variant bg-secondary flex justify-between items-center">
              <h3 className="font-headline font-bold text-sm text-on-surface">
                {locale === "ar" ? "قائمة الرسائل" : "Inquiries"} ({filteredInquiries.length})
              </h3>
            </div>

            {loading ? (
              <div className="p-12 text-center text-xs text-on-surface-variant animate-pulse">
                {locale === "ar" ? "جاري تحميل الرسائل..." : "Loading inquiries..."}
              </div>
            ) : filteredInquiries.length === 0 ? (
              <div className="p-12 text-center text-xs text-on-surface-variant">
                {locale === "ar" ? "لا توجد رسائل مطابقة حالياً." : "No matching inquiries found."}
              </div>
            ) : (
              <div className="divide-y divide-outline-variant max-h-[640px] overflow-y-auto">
                {filteredInquiries.map((inq) => {
                  const date = new Date(inq.createdAt).toLocaleDateString(
                    locale === "ar" ? "ar-EG" : "en-US",
                    {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    }
                  );
                  const tBadge = getTypeBadge(inq.type);
                  return (
                    <div
                      key={inq.id}
                      onClick={() => handleSelectInquiry(inq)}
                      className={`px-5 py-4 flex items-center justify-between hover:bg-secondary/70 transition-colors cursor-pointer ${
                        selectedInquiry?.id === inq.id
                          ? "bg-primary/5 border-l-4 border-primary"
                          : ""
                      }`}
                    >
                      <div className="space-y-1.5 flex-1 min-w-0 pr-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wide border ${tBadge.cls}`}
                          >
                            {tBadge.label}
                          </span>
                          <span
                            className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wide border ${getStatusBadge(
                              inq.status
                            )}`}
                          >
                            {inq.status || "new"}
                          </span>
                          {inq.category && (
                            <span className="text-[9px] px-2 py-0.5 rounded-full bg-secondary text-on-surface-variant border border-outline-variant font-medium">
                              {inq.category}
                            </span>
                          )}
                        </div>
                        <h4 className="font-bold text-xs text-on-surface truncate">
                          {inq.name} {inq.companyName ? `— ${inq.companyName}` : ""}
                        </h4>
                        <div className="flex items-center justify-between text-[10px] text-on-surface-variant">
                          <span className="font-mono">{inq.phone}</span>
                          <span>{date}</span>
                        </div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(inq.id);
                        }}
                        disabled={deletingId === inq.id}
                        className="p-1.5 rounded-lg border border-outline-variant hover:bg-red-50 hover:text-red-600 text-on-surface-variant transition-colors cursor-pointer flex-shrink-0"
                      >
                        <span className="material-symbols-outlined text-[16px]">delete</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Message Detail Panel */}
        <div className="lg:col-span-7">
          {selectedInquiry ? (
            <div className="border border-outline-variant rounded-2xl bg-white shadow-sm p-6 space-y-6">
              <div className="border-b border-outline-variant pb-4 flex flex-wrap justify-between items-start gap-4">
                <div>
                  <h3 className="font-headline font-bold text-lg text-on-surface">
                    {selectedInquiry.name}
                  </h3>
                  {selectedInquiry.companyName && (
                    <p className="text-xs font-semibold text-primary mt-0.5">
                      {selectedInquiry.companyName}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <span
                      className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wide border ${
                        getTypeBadge(selectedInquiry.type).cls
                      }`}
                    >
                      {getTypeBadge(selectedInquiry.type).label}
                    </span>
                    {selectedInquiry.category && (
                      <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-secondary border border-outline-variant text-on-surface font-semibold">
                        {selectedInquiry.category}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <div className="flex items-center gap-2">
                    <label className="text-[10px] font-bold uppercase text-on-surface-variant">
                      {locale === "ar" ? "الحالة:" : "Status:"}
                    </label>
                    <select
                      value={selectedInquiry.status || "new"}
                      disabled={updatingStatus}
                      onChange={(e) =>
                        handleUpdateInquiry(selectedInquiry.id, e.target.value, notesDraft)
                      }
                      className="bg-secondary border border-outline-variant rounded-lg px-3 py-1.5 text-xs font-bold text-on-surface focus:border-primary focus:outline-none"
                    >
                      <option value="new">{locale === "ar" ? "جديد (New)" : "New"}</option>
                      <option value="in_progress">
                        {locale === "ar" ? "قيد المتابعة (In Progress)" : "In Progress"}
                      </option>
                      <option value="responded">
                        {locale === "ar" ? "تم الرد (Responded)" : "Responded"}
                      </option>
                      <option value="closed">
                        {locale === "ar" ? "مغلق (Closed)" : "Closed"}
                      </option>
                    </select>
                  </div>
                  <span className="text-[10px] text-on-surface-variant">
                    {new Date(selectedInquiry.createdAt).toLocaleString(
                      locale === "ar" ? "ar-EG" : "en-US"
                    )}
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-secondary border border-outline-variant rounded-xl p-3.5">
                    <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider block mb-1">
                      {locale === "ar" ? "رقم الهاتف" : "Phone Number"}
                    </span>
                    <a
                      href={`tel:${selectedInquiry.phone}`}
                      className="text-xs font-bold text-primary hover:underline block font-mono"
                    >
                      {selectedInquiry.phone}
                    </a>
                  </div>
                  <div className="bg-secondary border border-outline-variant rounded-xl p-3.5">
                    <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider block mb-1">
                      {locale === "ar" ? "البريد الإلكتروني" : "Email Address"}
                    </span>
                    <a
                      href={`mailto:${selectedInquiry.email}`}
                      className="text-xs font-bold text-primary hover:underline block truncate font-mono"
                    >
                      {selectedInquiry.email}
                    </a>
                  </div>
                </div>

                {(selectedInquiry.productName || selectedInquiry.quantity) && (
                  <div className="bg-sky-50 border border-sky-200 rounded-xl p-4 flex flex-wrap justify-between items-center gap-4">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-sky-700 block">
                        {locale === "ar" ? "المنتج المطلوب" : "Requested Product / Solution"}
                      </span>
                      <span className="text-sm font-bold text-on-surface">
                        {selectedInquiry.productName || selectedInquiry.productId}
                      </span>
                    </div>
                    {selectedInquiry.quantity && (
                      <div className="px-3 py-1.5 rounded-lg bg-white border border-sky-200 text-xs font-bold text-sky-800">
                        {locale === "ar" ? "الكمية:" : "Quantity:"} {selectedInquiry.quantity}
                      </div>
                    )}
                  </div>
                )}

                <div className="bg-secondary border border-outline-variant rounded-xl p-5 space-y-3">
                  <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider block border-b border-outline-variant pb-2">
                    {locale === "ar" ? "تفاصيل الطلب / الرسالة" : "Inquiry / Request Message"}
                  </span>
                  <p className="text-xs text-on-surface leading-relaxed whitespace-pre-wrap bg-white p-4 rounded-lg border border-outline-variant">
                    {selectedInquiry.message}
                  </p>
                </div>

                {/* Admin Notes */}
                <div className="space-y-2">
                  <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
                    {locale === "ar" ? "ملاحظات الإدارة والمتابعة" : "Internal Admin Notes"}
                  </label>
                  <div className="flex gap-2">
                    <textarea
                      rows={2}
                      value={notesDraft}
                      onChange={(e) => setNotesDraft(e.target.value)}
                      placeholder={
                        locale === "ar"
                          ? "أضف ملاحظات المتابعة الداخلية لهذا الطلب..."
                          : "Add internal follow-up notes for this inquiry..."
                      }
                      className="flex-1 bg-secondary border border-outline-variant rounded-xl px-3.5 py-2 text-xs text-on-surface focus:border-primary focus:outline-none"
                    />
                    <button
                      type="button"
                      disabled={updatingStatus}
                      onClick={() =>
                        handleUpdateInquiry(
                          selectedInquiry.id,
                          selectedInquiry.status || "new",
                          notesDraft
                        )
                      }
                      className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-hover transition-colors cursor-pointer"
                    >
                      {locale === "ar" ? "حفظ الملاحظة" : "Save Note"}
                    </button>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <a
                    href={`https://wa.me/${selectedInquiry.phone.replace(/[^0-9]/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl text-center text-xs flex justify-center items-center gap-2 cursor-pointer transition-colors shadow-sm"
                  >
                    <span className="material-symbols-outlined text-[18px]">chat</span>
                    {locale === "ar" ? "تواصل عبر واتساب" : "Reply via WhatsApp"}
                  </a>
                  <button
                    onClick={() => handleDelete(selectedInquiry.id)}
                    className="bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 font-bold px-6 py-3 rounded-xl text-xs flex justify-center items-center gap-2 cursor-pointer transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                    {locale === "ar" ? "حذف" : "Delete"}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="border border-outline-variant border-dashed rounded-2xl p-16 text-center text-xs text-on-surface-variant bg-white h-full flex flex-col justify-center items-center space-y-3">
              <span className="material-symbols-outlined text-3xl text-on-surface-variant/60">
                mail_outline
              </span>
              <span>
                {locale === "ar"
                  ? "اختر رسالة من القائمة لعرض تفاصيلها بالكامل والرد عليها."
                  : "Select an inquiry from the list to view full specifications, update status, and reply."}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

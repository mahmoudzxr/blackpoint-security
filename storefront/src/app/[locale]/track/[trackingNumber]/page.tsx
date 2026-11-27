import React from "react";
import { getTranslation } from "@/lib/translations";
import Link from "next/link";
import { API_BASE_URL } from "@/lib/api";

interface Props {
  params: Promise<{ locale: string; trackingNumber: string }>;
}

interface OrderTrackingData {
  orderNumber: string;
  trackingNumber: string;
  status: string;
  createdAt: string;
  statusHistory: Array<{ status: string; updatedAt: string }>;
}

export default async function OrderTrackingPage({ params }: Props) {
  const { locale, trackingNumber } = await params;
  const t = getTranslation(locale);
  const isRtl = locale === "ar";

  let order: OrderTrackingData | null = null;
  let errorMsg = "";

  try {
    const res = await fetch(`${API_BASE_URL}/v1/orders/track/${trackingNumber}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const body = await res.json();
      order = body.data ?? body;
    } else {
      errorMsg = t.orderNotFound;
    }
  } catch (err) {
    errorMsg = "Unable to connect to backend server to verify tracking.";
  }

  // Predefined timeline steps to render
  const timelineSteps = [
    { status: "pending_whatsapp_confirmation", label: t.orderStatus_pending_whatsapp_confirmation, icon: "schedule" },
    { status: "confirmed", label: t.orderStatus_confirmed, icon: "verified" },
    { status: "preparing", label: t.orderStatus_preparing, icon: "build" },
    { status: "out_for_delivery", label: t.orderStatus_out_for_delivery, icon: "local_shipping" },
    { status: "delivered", label: t.orderStatus_delivered, icon: "home" }
  ];

  // Helper to determine step status
  const getStepState = (stepStatus: string, currentStatus: string, history: Array<{ status: string }> = []) => {
    const safeHistory = history || [];
    const hasStatus = safeHistory.some(h => h.status === stepStatus);
    const isCurrent = currentStatus === stepStatus;
    
    // Custom check for "confirmed" covering "new" and "contacted"
    if (stepStatus === "confirmed" && (currentStatus === "new" || currentStatus === "contacted" || currentStatus === "confirmed")) {
      return isCurrent ? "active" : "completed";
    }

    if (isCurrent) return "active";
    if (hasStatus) return "completed";
    
    // If current status is further down the line, mark previous ones as completed
    const currentIndex = timelineSteps.findIndex(s => s.status === currentStatus);
    const stepIndex = timelineSteps.findIndex(s => s.status === stepStatus);
    if (currentIndex > stepIndex) return "completed";

    return "upcoming";
  };

  return (
    <main className="py-12 px-6 max-w-4xl mx-auto w-full">
      {/* Back Link */}
      <div className="mb-8">
        <Link href={`/${locale}/track`} className="inline-flex items-center text-sm font-semibold text-primary hover:underline">
          <span className="material-symbols-outlined mr-1">arrow_back</span>
          {t.orderTracking}
        </Link>
      </div>

      {errorMsg || !order ? (
        <div className="text-center py-16 border border-outline-variant rounded-2xl bg-surface-container-high/20 p-8 space-y-4">
          <span className="material-symbols-outlined text-on-surface-variant text-5xl">warning</span>
          <h2 className="text-xl font-bold text-on-surface">{locale === "ar" ? "تعذر العثور على الطلب" : "Tracking Not Found"}</h2>
          <p className="text-on-surface-variant text-sm font-light">{errorMsg || t.orderNotFound}</p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Header info */}
          <div className="p-6 border border-outline-variant rounded-2xl bg-surface-container-high/40 glass-effect flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <span className="text-xs text-on-surface-variant uppercase tracking-wider block mb-1">{t.orderNum}</span>
              <h2 className="text-xl font-bold font-headline text-on-surface">{order.orderNumber}</h2>
            </div>
            <div>
              <span className="text-xs text-on-surface-variant uppercase tracking-wider block mb-1">{t.trackNum}</span>
              <h2 className="text-xl font-bold font-headline text-primary">{order.trackingNumber}</h2>
            </div>
            <div>
              <span className="text-xs text-on-surface-variant uppercase tracking-wider block mb-1">{locale === "ar" ? "تاريخ الطلب" : "Order Date"}</span>
              <h2 className="text-sm font-medium text-on-surface">{new Date(order.createdAt).toLocaleDateString(locale)}</h2>
            </div>
          </div>

          {/* Timeline Progress */}
          <div className="border border-outline-variant rounded-2xl p-8 bg-surface-container-high/20 space-y-8">
            <h3 className="text-lg font-bold font-headline text-on-surface">{t.statusHistory}</h3>

            <div className="relative">
              {/* Timeline Line */}
              <div className={`absolute top-0 bottom-0 ${isRtl ? "right-5" : "left-5"} w-0.5 bg-outline-variant md:hidden`}></div>
              
              {/* Desktop Timeline Line */}
              <div className="absolute left-8 right-8 top-5 h-0.5 bg-outline-variant hidden md:block"></div>

              <div className="grid grid-cols-1 md:grid-cols-5 gap-6 relative z-10">
                {timelineSteps.map((step, idx) => {
                  const state = getStepState(step.status, order!.status, order!.statusHistory);
                  
                  let bgClass = "bg-secondary border-outline-variant text-on-surface-variant";
                  if (state === "completed") {
                    bgClass = "bg-primary/20 border-primary text-primary";
                  } else if (state === "active") {
                    bgClass = "bg-primary border-primary text-on-primary ring-4 ring-primary/20 animate-pulse";
                  }

                  return (
                    <div key={idx} className="flex md:flex-col items-center gap-4 md:text-center">
                      <div className={`w-10 h-10 rounded-full border flex items-center justify-center ${bgClass} flex-shrink-0`}>
                        <span className="material-symbols-outlined text-sm">{step.icon}</span>
                      </div>
                      <div>
                        <p className={`text-sm font-bold ${state === "active" ? "text-primary" : "text-on-surface"}`}>{step.label}</p>
                        <p className="text-xs text-on-surface-variant mt-1 font-light">
                          {order!.statusHistory.find(h => h.status === step.status || (step.status === "confirmed" && (h.status === "new" || h.status === "contacted")))
                            ? new Date(order!.statusHistory.find(h => h.status === step.status || (step.status === "confirmed" && (h.status === "new" || h.status === "contacted")))!.updatedAt).toLocaleTimeString(locale, {hour: '2-digit', minute:'2-digit'})
                            : ""}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

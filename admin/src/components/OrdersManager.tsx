"use client";

import React, { useState, useEffect } from "react";
import { adminFetch } from "@/lib/api";
import { useLanguage } from "@/lib/LanguageContext";

interface OrderItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  lineTotal: number;
}

interface Order {
  id: string;
  orderNumber: string;
  trackingNumber: string;
  customerName: string;
  phone: string;
  governorate: string;
  city: string;
  addressLine: string;
  notes?: string;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  status: string;
  whatsappStatus: string;
  createdAt: string;
  statusHistory: Array<{ status: string; updatedAt: string }>;
}

export default function OrdersManager() {
  const { locale, t } = useLanguage();
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await adminFetch("http://localhost:5000/v1/admin/orders");
      if (res.ok) {
        const body = await res.json();
        const rawOrders = body.data ?? body;
        
        const mappedOrders = rawOrders.map((raw: any) => {
          const guest = raw.guestDetail;
          const cust = raw.customer;
          
          let customerName = t.guestLabel || "Guest";
          if (guest) {
            customerName = `${guest.firstName} ${guest.lastName}`.trim();
          } else if (cust) {
            customerName = `${cust.firstName} ${cust.lastName}`.trim();
          }

          const items = (raw.items || []).map((item: any) => ({
            productId: item.productId,
            productName: item.productNameSnapshot,
            price: item.unitPriceAmount,
            quantity: item.quantity,
            lineTotal: item.lineTotalAmount,
          }));

          return {
            id: raw.id,
            orderNumber: raw.orderNumber,
            trackingNumber: raw.trackingNumber,
            customerName,
            phone: guest?.phone || cust?.phone || "",
            governorate: guest?.governorate || "",
            city: guest?.city || "",
            addressLine: guest?.addressLine || "",
            notes: raw.notes || guest?.notes || "",
            items,
            subtotal: raw.subtotalAmount,
            shipping: raw.shippingAmount,
            total: raw.totalAmount,
            status: raw.status,
            whatsappStatus: raw.whatsappStatus,
            createdAt: raw.createdAt,
            statusHistory: raw.statusHistory || [],
          };
        });

        setOrders(mappedOrders);
        // Refresh selected order reference
        if (selectedOrder) {
          const fresh = mappedOrders.find((o: Order) => o.id === selectedOrder.id);
          if (fresh) setSelectedOrder(fresh);
        }
      } else {
        setError(t.failedLoadingOrders || "Failed loading orders from NestJS.");
      }
    } catch (err) {
      setError(t.unableConnectApi || "Unable to connect to NestJS API (port 5000).");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusUpdate = async (status: string) => {
    if (!selectedOrder) return;
    try {
      const res = await adminFetch(`http://localhost:5000/v1/admin/orders/${selectedOrder.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        fetchOrders();
      } else {
        alert("Failed to update status.");
      }
    } catch (err) {
      alert("Error contacting API.");
    }
  };

  const handleWhatsappStatusUpdate = async (whatsappStatus: string) => {
    if (!selectedOrder) return;
    try {
      const res = await adminFetch(`http://localhost:5000/v1/admin/orders/${selectedOrder.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ whatsappStatus }),
      });
      if (res.ok) {
        fetchOrders();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredOrders = orders.filter(
    (o) =>
      o.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.phone.includes(searchQuery)
  );

  const getOrderStatusTranslation = (status: string) => {
    const key = `orderStatus_${status}`;
    return (t as any)[key] || status;
  };

  return (
    <div className="space-y-6" dir={locale === "ar" ? "rtl" : "ltr"}>
      {/* Search Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold font-headline text-on-surface">{t.orderManagement}</h2>
          <p className="text-xs text-on-surface-variant font-light mt-1">
            {t.ordersSubtitle}
          </p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <input
            type="text"
            placeholder={t.searchOrdersPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full sm:w-64 bg-secondary border border-outline-variant rounded-lg px-4 py-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
          />
          <button 
            onClick={fetchOrders}
            className="p-2 border border-outline-variant rounded-lg bg-secondary text-on-surface-variant hover:text-on-surface hover:border-primary/40 cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">refresh</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-yellow-500/20 bg-yellow-500/5 text-yellow-400 text-xs">
          {error}
        </div>
      )}

      {loading && orders.length === 0 ? (
        <div className="text-center py-20 text-on-surface-variant font-light text-sm">
          {t.loadingOrders}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Orders Table Column */}
          <div className="lg:col-span-2 border border-outline-variant rounded-2xl overflow-hidden bg-surface-container-high/20 h-fit">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-outline-variant text-xs text-left">
                <thead className="bg-surface-container-high/60 text-on-surface-variant font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="px-5 py-4">{t.orderInfoCol}</th>
                    <th className="px-5 py-4">{t.customerCol}</th>
                    <th className="px-5 py-4">{t.totalCol}</th>
                    <th className="px-5 py-4">{t.statusCol}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {filteredOrders.map((order) => {
                    const isSelected = selectedOrder?.id === order.id;
                    return (
                      <tr 
                        key={order.id} 
                        onClick={() => setSelectedOrder(order)}
                        className={`cursor-pointer transition-colors ${
                          isSelected 
                            ? "bg-primary/10 border-l-2 border-l-primary" 
                            : "hover:bg-surface-container-high/20"
                        }`}
                      >
                        <td className="px-5 py-4">
                          <span className="font-bold text-primary block">{order.orderNumber}</span>
                          <span className="text-on-surface-variant text-[10px] block mt-1">TR: {order.trackingNumber}</span>
                        </td>
                        <td className="px-5 py-4">
                          <span className="font-semibold block">{order.customerName}</span>
                          <span className="text-on-surface-variant text-[10px] block mt-1">{order.phone}</span>
                        </td>
                        <td className="px-5 py-4 font-semibold">{order.total} {locale === "ar" ? t.currency : "EGP"}</td>
                        <td className="px-5 py-4">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            order.status === "pending_whatsapp_confirmation" ? "bg-yellow-400/10 text-yellow-400" : "bg-green-400/10 text-green-400"
                          }`}>
                            {getOrderStatusTranslation(order.status)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Details Pane Column */}
          <div className="border border-outline-variant rounded-2xl p-6 bg-surface-container-high/40 glass-effect h-fit space-y-6">
            {!selectedOrder ? (
              <div className="text-center py-24 text-on-surface-variant font-light text-sm space-y-2">
                <span className="material-symbols-outlined text-4xl">info</span>
                <p>{t.selectOrderPrompt}</p>
              </div>
            ) : (
              <div className="space-y-6 text-sm">
                {/* Meta details */}
                <div className="border-b border-outline-variant pb-4">
                  <h3 className="font-bold text-base font-headline text-on-surface">{selectedOrder.orderNumber}</h3>
                  <p className="text-xs text-on-surface-variant mt-1">{t.trackIdLabel}: {selectedOrder.trackingNumber}</p>
                  <p className="text-xs text-on-surface-variant mt-0.5">{t.createdLabel}: {new Date(selectedOrder.createdAt).toLocaleString(locale === "ar" ? "ar-EG" : "en-US")}</p>
                </div>

                {/* Shipping Info */}
                <div className="space-y-2">
                  <h4 className="font-bold font-headline text-xs uppercase tracking-wider text-on-surface-variant">{t.customerAddressLabel}</h4>
                  <div className="space-y-1">
                    <p className="font-semibold text-on-surface">{selectedOrder.customerName}</p>
                    <p className="text-xs text-on-surface-variant">{selectedOrder.phone}</p>
                    <p className="text-xs text-on-surface-variant mt-2 font-light">
                      {selectedOrder.addressLine}, {selectedOrder.city}, {selectedOrder.governorate}
                    </p>
                  </div>
                </div>

                {/* Items */}
                <div className="space-y-2">
                  <h4 className="font-bold font-headline text-xs uppercase tracking-wider text-on-surface-variant">{t.orderedItemsLabel}</h4>
                  <div className="divide-y divide-outline-variant border border-outline-variant rounded-xl bg-secondary/20 p-3 max-h-[150px] overflow-y-auto">
                    {selectedOrder.items.map((item, idx) => (
                      <div key={idx} className="py-2 flex justify-between text-xs">
                        <div>
                          <span className="font-semibold block">{item.productName}</span>
                          <span className="text-on-surface-variant text-[10px]">x{item.quantity}</span>
                        </div>
                        <span className="font-bold text-primary">{item.lineTotal} {locale === "ar" ? t.currency : "EGP"}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Totals */}
                <div className="border-t border-outline-variant pt-4 space-y-2 text-xs text-on-surface-variant">
                  <div className="flex justify-between">
                    <span>{t.subtotalLabel}</span>
                    <span>{selectedOrder.subtotal} {locale === "ar" ? t.currency : "EGP"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{t.shippingLabel}</span>
                    <span>{selectedOrder.shipping} {locale === "ar" ? t.currency : "EGP"}</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-on-surface pt-2 border-t border-outline-variant/60">
                    <span>{t.totalLabel}</span>
                    <span className="text-primary">{selectedOrder.total} {locale === "ar" ? t.currency : "EGP"}</span>
                  </div>
                </div>

                {/* Notes */}
                {selectedOrder.notes && (
                  <div className="space-y-1.5 p-3 rounded-lg border border-outline-variant bg-secondary/10 text-xs">
                    <span className="font-semibold text-on-surface-variant block uppercase tracking-wide">{t.customerNotesLabel}</span>
                    <p className="font-light text-on-surface">{selectedOrder.notes}</p>
                  </div>
                )}

                {/* Status Transitions */}
                <div className="border-t border-outline-variant pt-6 space-y-3">
                  <h4 className="font-bold font-headline text-xs uppercase tracking-wider text-on-surface-variant mb-2">{t.changeStatusLabel}</h4>
                  <div className="grid grid-cols-2 gap-2">
                    <button 
                      onClick={() => handleStatusUpdate("confirmed")}
                      className="px-3 py-2 border border-outline-variant rounded-lg text-xs font-semibold text-on-surface bg-secondary hover:border-primary/30 transition-all cursor-pointer text-center"
                    >
                      {t.confirmOrderBtn}
                    </button>
                    <button 
                      onClick={() => handleStatusUpdate("preparing")}
                      className="px-3 py-2 border border-outline-variant rounded-lg text-xs font-semibold text-on-surface bg-secondary hover:border-primary/30 transition-all cursor-pointer text-center"
                    >
                      {t.prepareDevicesBtn}
                    </button>
                    <button 
                      onClick={() => handleStatusUpdate("out_for_delivery")}
                      className="px-3 py-2 border border-outline-variant rounded-lg text-xs font-semibold text-on-surface bg-secondary hover:border-primary/30 transition-all cursor-pointer text-center"
                    >
                      {t.outForDeliveryBtn}
                    </button>
                    <button 
                      onClick={() => handleStatusUpdate("delivered")}
                      className="px-3 py-2 border border-outline-variant rounded-lg text-xs font-semibold text-on-primary bg-primary hover:bg-primary/90 transition-all cursor-pointer text-center animate-pulse"
                    >
                      {t.markDeliveredBtn}
                    </button>
                  </div>
                </div>

                {/* WhatsApp status */}
                <div className="border-t border-outline-variant pt-4 space-y-2">
                  <span className="text-xs text-on-surface-variant font-semibold block uppercase">{t.whatsAppLogLabel}:</span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleWhatsappStatusUpdate("confirmed_by_admin")}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                        selectedOrder.whatsappStatus === "confirmed_by_admin"
                          ? "bg-green-400/20 border-green-400 text-green-400"
                          : "border-outline-variant bg-secondary text-on-surface-variant hover:text-on-surface"
                      }`}
                    >
                      {t.verifiedSendBtn}
                    </button>
                    <button
                      onClick={() => handleWhatsappStatusUpdate("abandoned")}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                        selectedOrder.whatsappStatus === "abandoned"
                          ? "bg-red-400/20 border-red-400 text-red-400"
                          : "border-outline-variant bg-secondary text-on-surface-variant hover:text-on-surface"
                      }`}
                    >
                      {t.abandonedBtn}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

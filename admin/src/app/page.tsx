"use client";

import React, { useState, useEffect } from "react";
import { adminFetch } from "@/lib/api";
import OrdersManager from "@/components/OrdersManager";

interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  total: number;
  status: string;
  createdAt: string;
}

export default function AdminDashboardPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await adminFetch("http://localhost:5000/v1/admin/orders");
        if (res.ok) {
          const body = await res.json();
          const rawOrders = body.data ?? body;
          
          const mappedOrders = rawOrders.map((raw: any) => {
            const guest = raw.guestDetail;
            const cust = raw.customer;
            
            let customerName = "Guest";
            if (guest) {
              customerName = `${guest.firstName} ${guest.lastName}`.trim();
            } else if (cust) {
              customerName = `${cust.firstName} ${cust.lastName}`.trim();
            }

            return {
              id: raw.id,
              orderNumber: raw.orderNumber,
              customerName,
              phone: guest?.phone || cust?.phone || "",
              total: raw.totalAmount,
              status: raw.status,
              createdAt: raw.createdAt
            };
          });

          setOrders(mappedOrders);
        } else {
          setErrorMsg("Failed loading orders from NestJS.");
        }
      } catch (err) {
        setErrorMsg("Unable to connect to NestJS API (port 5000).");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Calculate stats
  const totalOrders = orders.length;
  const pendingOrders = orders.filter(o => o.status === "pending_whatsapp_confirmation" || o.status === "new").length;
  const totalSales = orders.filter(o => o.status === "delivered" || o.status === "confirmed").reduce((acc, o) => acc + o.total, 0);

  const stats = [
    { title: "Total Orders", value: totalOrders, icon: "receipt_long", color: "text-blue-400" },
    { title: "Pending Orders", value: pendingOrders, icon: "pending", color: "text-yellow-400" },
    { title: "Confirmed Sales", value: `${totalSales} EGP`, icon: "payments", color: "text-green-400" }
  ];

  return (
    <div className="space-y-8">
      {/* Page Title */}
      <div>
        <h2 className="text-2xl font-bold font-headline text-on-surface">Overview</h2>
        <p className="text-sm text-on-surface-variant font-light mt-1">
          Review business statistics and recent WhatsApp orders.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, idx) => (
          <div key={idx} className="border border-outline-variant p-6 rounded-2xl bg-surface-container-high/40 flex items-center justify-between">
            <div className="space-y-2">
              <span className="text-xs text-on-surface-variant font-medium uppercase tracking-wider">{stat.title}</span>
              <p className="text-2xl font-bold font-headline text-on-surface">{stat.value}</p>
            </div>
            <span className={`material-symbols-outlined text-3xl ${stat.color}`}>{stat.icon}</span>
          </div>
        ))}
      </div>

      {/* Recent Orders section */}
      <div className="border border-outline-variant rounded-2xl p-6 bg-surface-container-high/20 space-y-4">
        <h3 className="text-lg font-bold font-headline text-on-surface flex items-center gap-2">
          <span className="w-2 h-5 bg-primary rounded"></span>
          Recent WhatsApp Orders
        </h3>
        <OrdersManager />
      </div>
    </div>
  );
}

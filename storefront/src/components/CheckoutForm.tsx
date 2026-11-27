"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/CartContext";
import { getTranslation } from "@/lib/translations";
import { API_BASE_URL } from "@/lib/api";

interface CheckoutFormProps {
  locale: string;
}

export default function CheckoutForm({ locale }: CheckoutFormProps) {
  const { cart, cartSubtotal, clearCart } = useCart();
  const t = getTranslation(locale);
  const router = useRouter();

  // Form states
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [gov, setGov] = useState("Cairo");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Dynamic shipping calculation
  let shipping = 100;
  const normalizedGov = gov.trim().toLowerCase();
  if (normalizedGov.includes("cairo") || gov.includes("القاهرة")) {
    shipping = 50;
  } else if (normalizedGov.includes("giza") || gov.includes("الجيزة")) {
    shipping = 50;
  } else if (normalizedGov.includes("alex") || gov.includes("الإسكندرية")) {
    shipping = 70;
  }

  const total = cartSubtotal + shipping;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    setLoading(true);
    setError(null);

    const payload = {
      customerName: name,
      phone,
      governorate: gov,
      city,
      addressLine: address,
      notes,
      items: cart.map((item) => ({
        productId: item.id,
        productName: item.name,
        price: item.price,
        quantity: item.quantity,
      })),
    };

    try {
      const res = await fetch(`${API_BASE_URL}/v1/checkout/whatsapp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const body = await res.json();
        const data = body.data ?? body;

        // Clear local shopping cart state
        clearCart();

        // Trigger WhatsApp redirection window
        try {
          window.open(data.whatsappUrl, "_blank");
        } catch (e) {
          console.error("Popup blocked or failed", e);
        }

        // Redirect to success confirmation page
        const queryParams = new URLSearchParams({
          orderNumber: data.orderNumber || "",
          trackingNumber: data.trackingNumber || "",
          whatsappUrl: data.whatsappUrl || "",
          whatsappMessage: data.whatsappMessage || "",
          subtotal: String(cartSubtotal),
          shipping: String(shipping),
          total: String(total),
        });

        router.push(`/${locale}/checkout/confirmation?${queryParams.toString()}`);
      } else {
        const errorData = await res.json().catch(() => ({}));
        setError(errorData.message || "Failed to create order. Please try again.");
      }
    } catch (err) {
      console.error(err);
      setError("Unable to connect to backend server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 font-body">
      {/* Checkout Form */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-2 space-y-6 border border-[#E2E8F0] p-6 md:p-8 rounded-3xl bg-white shadow-xs"
      >
        <h2 className="text-xl font-extrabold font-headline text-[#172033] border-b border-[#E2E8F0] pb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-[#0284C7]">local_shipping</span>
          {t.address}
        </h2>

        {error && (
          <div className="p-4 rounded-xl border border-[#FECACA] bg-[#FEF2F2] text-[#DC2626] text-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-bold text-[#475569] uppercase tracking-wider mb-2">
              {t.fullName}
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 py-3 text-sm text-[#172033] focus:bg-white focus:border-[#0284C7] focus:outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#475569] uppercase tracking-wider mb-2">
              {t.phone}
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 py-3 text-sm text-[#172033] focus:bg-white focus:border-[#0284C7] focus:outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#475569] uppercase tracking-wider mb-2">
              {t.gov}
            </label>
            <select
              value={gov}
              onChange={(e) => setGov(e.target.value)}
              className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 py-3 text-sm text-[#172033] focus:bg-white focus:border-[#0284C7] focus:outline-none transition-all cursor-pointer"
            >
              <option value="Cairo">Cairo (القاهرة)</option>
              <option value="Giza">Giza (الجيزة)</option>
              <option value="Alexandria">Alexandria (الإسكندرية)</option>
              <option value="Other">Other Governorate (محافظة أخرى)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#475569] uppercase tracking-wider mb-2">
              {t.city}
            </label>
            <input
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 py-3 text-sm text-[#172033] focus:bg-white focus:border-[#0284C7] focus:outline-none transition-all"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#475569] uppercase tracking-wider mb-2">
            {t.addressLine}
          </label>
          <input
            type="text"
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 py-3 text-sm text-[#172033] focus:bg-white focus:border-[#0284C7] focus:outline-none transition-all"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#475569] uppercase tracking-wider mb-2">
            {t.notes} ({locale === "ar" ? "اختياري" : "Optional"})
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 py-3 text-sm text-[#172033] focus:bg-white focus:border-[#0284C7] focus:outline-none transition-all resize-y"
          />
        </div>

        <button
          type="submit"
          disabled={loading || cart.length === 0}
          className="w-full bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold py-4 rounded-xl transition-all shadow-xs uppercase tracking-wider text-xs disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {loading ? t.loading : t.placeOrder}
        </button>
      </form>

      {/* Cart Summary */}
      <div className="border border-[#E2E8F0] p-6 rounded-3xl bg-white shadow-xs h-fit space-y-6">
        <h2 className="text-lg font-extrabold font-headline text-[#172033] border-b border-[#E2E8F0] pb-3 flex items-center gap-2">
          <span className="material-symbols-outlined text-[#0284C7]">shopping_bag</span>
          {t.cartSummary}
        </h2>

        <div className="divide-y divide-[#E2E8F0] max-h-[300px] overflow-y-auto pr-2">
          {cart.map((item) => (
            <div key={item.id} className="py-3 flex justify-between text-xs">
              <div className="text-left rtl:text-right">
                <span className="font-bold text-[#172033]">{item.name}</span>
                <span className="text-[#64748B] block text-[11px] mt-0.5">x{item.quantity}</span>
              </div>
              <span className="font-bold text-[#0284C7] font-mono">
                {item.price * item.quantity} {t.currency}
              </span>
            </div>
          ))}
        </div>

        <div className="border-t border-[#E2E8F0] pt-4 space-y-2 text-xs text-[#64748B]">
          <div className="flex justify-between">
            <span>{t.subtotal}</span>
            <span className="font-mono font-semibold text-[#172033]">
              {cartSubtotal} {t.currency}
            </span>
          </div>
          <div className="flex justify-between">
            <span>{t.shipping}</span>
            <span className="font-mono font-semibold text-[#172033]">
              {shipping} {t.currency}
            </span>
          </div>
          <div className="flex justify-between text-sm font-extrabold text-[#172033] pt-3 border-t border-[#E2E8F0]">
            <span>{t.total}</span>
            <span className="text-[#0284C7] font-mono">
              {total} {t.currency}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

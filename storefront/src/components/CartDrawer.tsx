"use client";

import React from "react";
import { useCart } from "@/lib/CartContext";
import { getTranslation } from "@/lib/translations";
import Link from "next/link";
import { resolveStorefrontMediaUrl } from "@/lib/api";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  locale: string;
}

export default function CartDrawer({ isOpen, onClose, locale }: CartDrawerProps) {
  const { cart, updateQuantity, removeFromCart, cartSubtotal, cartCount } = useCart();
  const t = getTranslation(locale);
  const isRtl = locale === "ar";

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden"
      aria-labelledby="slide-over-title"
      role="dialog"
      aria-modal="true"
    >
      {/* Background backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/40 transition-opacity backdrop-blur-xs"
        onClick={onClose}
      ></div>

      <div className={`fixed inset-y-0 max-w-full flex ${isRtl ? "left-0" : "right-0"}`}>
        <div className="w-screen max-w-md">
          <div className="h-full flex flex-col bg-white border-l border-outline-variant shadow-xl">
            {/* Drawer Header */}
            <div className="px-4 sm:px-6 py-5 border-b border-outline-variant flex justify-between items-center bg-secondary">
              <h2 className="text-lg font-bold font-headline text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">shopping_cart</span>
                {t.cart} ({cartCount})
              </h2>
              <button
                onClick={onClose}
                className="text-on-surface-variant hover:text-on-surface rounded-md focus:outline-none cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-4">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col justify-center items-center text-center">
                  <span className="material-symbols-outlined text-on-surface-variant text-5xl mb-4">
                    remove_shopping_cart
                  </span>
                  <p className="text-on-surface-variant text-sm">{t.emptyCart}</p>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-4 p-3 sm:p-4 rounded-xl border border-outline-variant bg-secondary/50 hover:border-primary/30 transition-all duration-200"
                  >
                    <div className="flex-shrink-0 w-16 h-16 bg-white rounded-lg flex items-center justify-center p-2 border border-outline-variant relative overflow-hidden">
                      {item.imageUrl ? (
                        <img
                          src={resolveStorefrontMediaUrl(item.imageUrl)}
                          alt={item.name}
                          className="max-w-full max-h-full object-contain"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full border-2 border-primary/40 flex items-center justify-center text-primary text-[10px] font-bold">
                          BP
                        </div>
                      )}
                    </div>

                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <h4 className="text-xs sm:text-sm font-bold text-on-surface line-clamp-1">
                          {item.name}
                        </h4>
                        <p className="text-xs text-primary font-bold mt-1">
                          {item.price} {t.currency}
                        </p>
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex justify-between items-center mt-2">
                        <div className="flex items-center border border-outline-variant rounded-md bg-white">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="px-2 py-0.5 text-on-surface-variant hover:text-on-surface text-xs sm:text-sm cursor-pointer"
                          >
                            -
                          </button>
                          <span className="px-2.5 py-0.5 text-xs sm:text-sm font-semibold text-on-surface">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="px-2 py-0.5 text-on-surface-variant hover:text-on-surface text-xs sm:text-sm cursor-pointer"
                          >
                            +
                          </button>
                        </div>

                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-red-600 hover:text-red-700 text-xs flex items-center gap-1 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-xs">delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer Summary & Action */}
            {cart.length > 0 && (
              <div className="border-t border-outline-variant px-4 sm:px-6 py-6 bg-secondary space-y-4">
                <div className="flex justify-between text-base font-bold text-on-surface">
                  <span>{t.subtotal}</span>
                  <span className="text-primary">
                    {cartSubtotal} {t.currency}
                  </span>
                </div>

                <Link
                  href={`/${locale}/checkout`}
                  onClick={onClose}
                  className="w-full flex justify-center items-center py-3.5 px-6 rounded-xl text-sm font-bold text-white bg-primary hover:bg-primary-hover shadow-sm transition-all duration-200"
                >
                  {t.checkout}
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { API_BASE_URL } from "./api";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
  slug: string;
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeFromCart: (slug: string) => void;
  updateQuantity: (slug: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);

  // Load cart from localStorage on mount and validate against active products
  useEffect(() => {
    const stored = localStorage.getItem("black_point_cart");
    let initialCart: CartItem[] = [];
    if (stored) {
      try {
        initialCart = JSON.parse(stored);
        setCart(initialCart);
      } catch (e) {
        console.error("Failed parsing stored cart", e);
      }
    }

    const validateCart = async () => {
      if (initialCart.length === 0) return;
      try {
        const lastValidated = Number(sessionStorage.getItem("bp_cart_validated_at") || "0");
        if (Date.now() - lastValidated < 5 * 60 * 1000) {
          return;
        }
        sessionStorage.setItem("bp_cart_validated_at", String(Date.now()));
        const res = await fetch(`${API_BASE_URL}/v1/products`);
        if (res.ok) {
          const body = await res.json();
          // Support both direct array and wrapped response formats
          const activeProducts = Array.isArray(body) ? body : (body.data ?? []);
          
          if (activeProducts.length === 0) {
            // Keep the cart if the server returns no products (could be a temp error or empty state)
            return;
          }

          const activeSlugMap = new Map<string, any>(
            activeProducts.map((p: any) => [p.slug, p])
          );

          let modified = false;
          const validatedCart: CartItem[] = [];

          for (const item of initialCart) {
            // 1. Try to find product by ID first
            const activeById = activeProducts.find((p: any) => p.id === item.id);
            if (activeById) {
              const currentPrice = activeById.salePrice || activeById.price;
              if (
                item.price !== currentPrice ||
                item.imageUrl !== activeById.imageUrl ||
                item.slug !== activeById.slug
              ) {
                modified = true;
                validatedCart.push({
                  ...item,
                  price: currentPrice,
                  imageUrl: activeById.imageUrl || "",
                  slug: activeById.slug
                });
              } else {
                validatedCart.push(item);
              }
            } else {
              // 2. Fall back to matching by slug (database ID changed after re-seeding)
              const activeBySlug = activeSlugMap.get(item.slug);
              if (activeBySlug) {
                modified = true;
                validatedCart.push({
                  ...item,
                  id: activeBySlug.id,
                  price: activeBySlug.salePrice || activeBySlug.price,
                  imageUrl: activeBySlug.imageUrl || ""
                });
              } else {
                // Product is completely removed from catalog
                modified = true;
              }
            }
          }

          if (modified) {
            setCart(validatedCart);
            localStorage.setItem("black_point_cart", JSON.stringify(validatedCart));
          }
        }
      } catch (err) {
        console.error("Failed validating cart items against backend products list", err);
      }
    };

    validateCart();
  }, []);

  // Save cart to localStorage when changed
  const saveCart = (newCart: CartItem[]) => {
    setCart(newCart);
    localStorage.setItem("black_point_cart", JSON.stringify(newCart));
  };

  const addToCart = (newItem: Omit<CartItem, "quantity">) => {
    const existing = cart.find((item) => item.id === newItem.id);
    if (existing) {
      const updated = cart.map((item) =>
        item.id === newItem.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
      saveCart(updated);
    } else {
      saveCart([...cart, { ...newItem, quantity: 1 }]);
    }
  };

  const removeFromCart = (id: string) => {
    saveCart(cart.filter((item) => item.id !== id));
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id);
    } else {
      saveCart(
        cart.map((item) => (item.id === id ? { ...item, quantity } : item))
      );
    }
  };

  const clearCart = () => {
    saveCart([]);
  };

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartSubtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        cartSubtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}

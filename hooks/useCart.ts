"use client";

import { useEffect, useMemo, useState } from "react";
import type { CartItem, CartState, GiftBox, Item } from "@/types/models";

const STORAGE_KEY = "ugift-cart";

function loadCart(): CartState {
  if (typeof window === "undefined") return { giftBoxId: null, items: [] };
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return { giftBoxId: null, items: [] };
    return JSON.parse(stored) as CartState;
  } catch {
    return { giftBoxId: null, items: [] };
  }
}

function saveCart(cart: CartState) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
}

export function useCart() {
  const [cart, setCart] = useState<CartState>({ giftBoxId: null, items: [] });
  const [cartLoaded, setCartLoaded] = useState(false);

  useEffect(() => {
    setCart(loadCart());
    setCartLoaded(true);
  }, []);

  useEffect(() => {
    if (!cartLoaded) return;
    saveCart(cart);
  }, [cart, cartLoaded]);

  const itemCount = useMemo(() => cart.items.reduce((total, item) => total + item.quantity, 0), [cart.items]);

  function setGiftBoxId(giftBoxId: string) {
    setCart((current) => ({ ...current, giftBoxId }));
  }

  function addItem(itemId: string) {
    setCart((current) => {
      const existing = current.items.find((item) => item.itemId === itemId);
      if (existing) {
        return {
          ...current,
          items: current.items.map((item) => (item.itemId === itemId ? { ...item, quantity: item.quantity + 1 } : item)),
        };
      }
      return { ...current, items: [...current.items, { itemId, quantity: 1 }] };
    });
  }

  function removeItem(itemId: string) {
    setCart((current) => ({ ...current, items: current.items.filter((item) => item.itemId !== itemId) }));
  }

  function updateItemQuantity(itemId: string, quantity: number) {
    setCart((current) => ({
      ...current,
      items: current.items
        .map((item) => (item.itemId === itemId ? { ...item, quantity: Math.max(1, quantity) } : item))
        .filter((item) => item.quantity > 0),
    }));
  }

  function clearCart() {
    setCart({ giftBoxId: null, items: [] });
  }

  return {
    cart,
    itemCount,
    setGiftBoxId,
    addItem,
    removeItem,
    updateItemQuantity,
    clearCart,
  };
}

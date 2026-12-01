"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import type { CartItem } from "@/lib/cart";
import {
  addToCart,
  cartCount,
  cartTotal,
  changeQuantity,
  clearCart,
  loadCart,
  removeFromCart,
  saveCart,
} from "@/lib/cart";
import { usePaymentMethod } from "@/components/PaymentProvider";

const CartContext = createContext<{
  items: CartItem[];
  add: (product: Omit<CartItem, "quantity">) => void;
  remove: (id: string) => void;
  changeQuantity: (id: string, delta: number) => void;
  clear: () => void;
  count: number;
  total: number;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
} | null>(null);

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart debe usarse dentro de un CartProvider");
  }
  return context;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const { paymentMethod } = usePaymentMethod();

  useEffect(() => {
    // Hidratación SSR: el servidor siempre renderiza carrito vacío, así que
    // localStorage se lee después de montar para evitar hydration mismatch
    // (patrón recomendado por React para datos client-only).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setItems(loadCart());
  }, []);

  const persist = useCallback((next: CartItem[]) => {
    setItems(next);
    saveCart(next);
  }, []);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const add = useCallback(
    (product: Omit<CartItem, "quantity">) => {
      persist(addToCart(items, product));
      setIsOpen(true);
    },
    [items, persist]
  );

  const remove = useCallback(
    (id: string) => {
      persist(removeFromCart(items, id));
    },
    [items, persist]
  );

  const changeQty = useCallback(
    (id: string, delta: number) => {
      persist(changeQuantity(items, id, delta));
    },
    [items, persist]
  );

  const clear = useCallback(() => {
    persist(clearCart());
  }, [persist]);

  return (
    <CartContext.Provider
      value={{
        items,
        add,
        remove,
        changeQuantity: changeQty,
        clear,
        count: cartCount(items),
        total: cartTotal(items, paymentMethod),
        isOpen,
        openCart,
        closeCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

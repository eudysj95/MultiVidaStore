"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useSearchParams } from "next/navigation";
import {
  DEFAULT_PAYMENT_METHOD,
  isPaymentMethod,
  readStoredPaymentMethod,
  storePaymentMethod,
  type PaymentMethod,
} from "@/lib/payment";

interface PaymentContextValue {
  paymentMethod: PaymentMethod;
  setPaymentMethod: (method: PaymentMethod) => void;
}

const PaymentContext = createContext<PaymentContextValue | null>(null);

export function PaymentProvider({ children }: { children: ReactNode }) {
  const searchParams = useSearchParams();
  const urlMethod = searchParams.get("payment");

  // Hidratación: el servidor no ve localStorage ni query params, así que el
  // primer render debe coincidir con DEFAULT y sincronizar después de montar
  // (mismo rationale que CartProvider; ver nota en su efecto de carga).
  const [paymentMethod, setState] = useState<PaymentMethod>(
    DEFAULT_PAYMENT_METHOD
  );

  useEffect(() => {
    if (isPaymentMethod(urlMethod)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setState(urlMethod);
      storePaymentMethod(urlMethod);
      return;
    }
    setState(readStoredPaymentMethod());
  }, [urlMethod]);

  const setPaymentMethod = useCallback((method: PaymentMethod) => {
    setState(method);
    storePaymentMethod(method);
  }, []);

  const value = useMemo(
    () => ({ paymentMethod, setPaymentMethod }),
    [paymentMethod, setPaymentMethod]
  );

  return (
    <PaymentContext.Provider value={value}>{children}</PaymentContext.Provider>
  );
}

export function usePaymentMethod(): PaymentContextValue {
  const context = useContext(PaymentContext);

  if (!context) {
    throw new Error("usePaymentMethod debe usarse dentro de PaymentProvider");
  }

  return context;
}

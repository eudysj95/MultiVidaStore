export type PaymentMethod = "bolivares" | "dolar" | "cashea";

export const PAYMENT_METHODS: {
  value: PaymentMethod;
  label: string;
  hint: string;
}[] = [
  { value: "bolivares", label: "Bolívares", hint: "Bs." },
  { value: "dolar", label: "Dólar", hint: "USD" },
  { value: "cashea", label: "Cashea", hint: "Cashea" },
];

export const DEFAULT_PAYMENT_METHOD: PaymentMethod = "bolivares";

const STORAGE_KEY = "multividastore:payment-method";

export function isPaymentMethod(
  value: string | null | undefined
): value is PaymentMethod {
  return value === "bolivares" || value === "dolar" || value === "cashea";
}

export function readStoredPaymentMethod(): PaymentMethod {
  if (typeof window === "undefined") return DEFAULT_PAYMENT_METHOD;

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return isPaymentMethod(stored) ? stored : DEFAULT_PAYMENT_METHOD;
  } catch {
    return DEFAULT_PAYMENT_METHOD;
  }
}

export function storePaymentMethod(method: PaymentMethod) {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(STORAGE_KEY, method);
  } catch {
    // Ignoramos errores de almacenamiento (modo privado, cuota, etc.).
  }
}

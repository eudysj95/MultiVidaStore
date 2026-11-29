import type { PaymentMethod } from "@/lib/payment";

export type ProductPrices = {
  bolivares: number | null;
  dolar: number | null;
  cashea: number | null;
};

export type CartItem = {
  id: string;
  name: string;
  price: number;
  prices?: ProductPrices;
  currency: PaymentMethod;
  image: string;
  href: string;
  quantity: number;
};

export function priceForMethod(
  item: CartItem,
  method: PaymentMethod
): number | null {
  if (item.prices) {
    if (method === "cashea") return item.prices.cashea ?? item.prices.dolar;
    if (method === "bolivares") return item.prices.bolivares ?? item.prices.dolar;
    return item.prices.dolar;
  }
  return item.price;
}

export function productPrices(product: {
  price_bs: number;
  price_usd: number | null;
  price_cashea: number | null;
}): ProductPrices {
  return {
    bolivares: product.price_bs != null ? Number(product.price_bs) : null,
    dolar: product.price_usd != null ? Number(product.price_usd) : null,
    cashea: product.price_cashea != null ? Number(product.price_cashea) : null,
  };
}

export function productPrice(
  product: {
    price_bs: number;
    price_usd: number | null;
    price_cashea: number | null;
  },
  method: PaymentMethod
): number | null {
  const prices = productPrices(product);
  if (method === "cashea") return prices.cashea ?? prices.dolar;
  if (method === "bolivares") return prices.bolivares ?? prices.dolar;
  return prices.dolar;
}

const STORAGE_KEY = "multividastore:cart";

export function loadCart(): CartItem[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]) {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignoramos errores de almacenamiento (modo privado, cuota, etc.).
  }
}

export function addToCart(items: CartItem[], product: Omit<CartItem, "quantity">): CartItem[] {
  const existing = items.find((item) => item.id === product.id);

  if (existing) {
    return items.map((item) =>
      item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
    );
  }

  return [...items, { ...product, quantity: 1 }];
}

export function removeFromCart(items: CartItem[], id: string): CartItem[] {
  return items.filter((item) => item.id !== id);
}

export function changeQuantity(items: CartItem[], id: string, delta: number): CartItem[] {
  return items
    .map((item) => {
      if (item.id !== id) return item;
      const newQty = item.quantity + delta;
      return newQty <= 0 ? null : { ...item, quantity: newQty };
    })
    .filter((item): item is CartItem => item !== null);
}

export function clearCart(): CartItem[] {
  return [];
}

export function cartTotal(items: CartItem[], method: PaymentMethod): number {
  return items.reduce((sum, item) => {
    const price = priceForMethod(item, method);
    return price != null ? sum + price * item.quantity : sum;
  }, 0);
}

export function cartCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

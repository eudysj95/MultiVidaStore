export type CartItem = {
  id: string;
  name: string;
  price: number;
  currency: "bolivares" | "dolar" | "cashea";
  image: string;
  href: string;
  quantity: number;
};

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

export function cartTotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

export function cartCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

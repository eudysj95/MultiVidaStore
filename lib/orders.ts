import { createClient } from "@/lib/supabase";
import type { PaymentMethod } from "@/lib/payment";

export type OrderStatus = "pending" | "confirmed" | "delivered" | "cancelled";

export type OrderItem = {
  product_id: string;
  name: string;
  quantity: number;
  unit_price: number | null;
};

export type Order = {
  id: string;
  items: OrderItem[];
  payment_method: PaymentMethod;
  total: number;
  status: OrderStatus;
  stock_applied: boolean;
  created_at: string;
  updated_at: string;
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pendiente",
  confirmed: "Confirmado",
  delivered: "Entregado",
  cancelled: "Cancelado",
};

export function orderRef(id: string): string {
  return id.slice(0, 8).toUpperCase();
}

export function newOrderId(): string {
  return crypto.randomUUID();
}

export async function createOrder(input: {
  id: string;
  items: OrderItem[];
  paymentMethod: PaymentMethod;
  total: number;
}): Promise<void> {
  const supabase = createClient();
  if (!supabase) return;

  try {
    const { error } = await supabase.from("orders").insert({
      id: input.id,
      items: input.items,
      payment_method: input.paymentMethod,
      total: input.total,
      status: "pending",
      stock_applied: false,
    });

    if (error) {
      console.error("No se pudo registrar el pedido:", error.message);
    }
  } catch {
    // El envío por WhatsApp nunca debe bloquearse por un fallo de registro.
  }
}

export async function setOrderStatus(
  orderId: string,
  status: OrderStatus
): Promise<{ error: string | null }> {
  const supabase = createClient();
  if (!supabase) return { error: "Supabase no configurado" };

  const { error } = await supabase.rpc("set_order_status", {
    p_order_id: orderId,
    p_status: status,
  });

  return { error: error ? error.message : null };
}

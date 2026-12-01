"use client";

import { createClient } from "@/lib/supabase";
import { useEffect, useState } from "react";
import {
  orderRef,
  setOrderStatus,
  ORDER_STATUS_LABELS,
  type Order,
  type OrderStatus,
} from "@/lib/orders";
import { PAYMENT_METHODS } from "@/lib/payment";

const STATUS_BADGES: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-700",
  confirmed: "bg-blue-100 text-blue-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-gray-100 text-gray-500",
};

const FILTERS: { value: "all" | OrderStatus; label: string }[] = [
  { value: "all", label: "Todos" },
  { value: "pending", label: "Pendientes" },
  { value: "confirmed", label: "Confirmados" },
  { value: "delivered", label: "Entregados" },
  { value: "cancelled", label: "Cancelados" },
];

function paymentLabel(method: string): string {
  return PAYMENT_METHODS.find((m) => m.value === method)?.label ?? method;
}

function formatDate(value: string): string {
  return new Date(value).toLocaleString("es-VE", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function OrdersPage() {
  const supabase = createClient();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(supabase != null);
  const [error, setError] = useState<string | null>(
    supabase ? null : "Supabase no configurado"
  );
  const [filter, setFilter] = useState<"all" | OrderStatus>("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!supabase) return;

    const fetchOrders = async () => {
      setLoading(true);
      setError(null);
      const { data, error } = await supabase
        .from("orders")
        .select("id, items, payment_method, total, status, stock_applied, created_at, updated_at")
        .order("created_at", { ascending: false });

      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }

      setOrders((data as unknown as Order[]) || []);
      setLoading(false);
    };

    fetchOrders();
  }, [supabase, reloadKey]);

  const handleStatusChange = async (order: Order, next: OrderStatus) => {
    if (!supabase) return;

    const ref = orderRef(order.id);
    if (next === "confirmed") {
      if (
        !window.confirm(
          `¿Confirmar el pedido ${ref}? Se descontará el stock de los productos.`
        )
      ) {
        return;
      }
    } else if (next === "delivered") {
      if (!window.confirm(`¿Marcar el pedido ${ref} como entregado?`)) {
        return;
      }
    } else if (next === "cancelled") {
      const detail =
        order.status === "pending"
          ? "Todavía no se descontó stock."
          : "El stock de los productos se restaurará.";
      if (!window.confirm(`¿Cancelar el pedido ${ref}? ${detail}`)) {
        return;
      }
    }

    setBusyId(order.id);
    const { error } = await setOrderStatus(order.id, next);
    setBusyId(null);

    if (error) {
      alert("Error al actualizar el pedido: " + error);
      return;
    }
    setReloadKey((key) => key + 1);
  };

  const visibleOrders =
    filter === "all" ? orders : orders.filter((order) => order.status === filter);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-blue"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between items-center mb-2">
        <div>
          <h1 className="text-2xl font-bold text-brand-black">Pedidos</h1>
          <p className="text-gray-600">
            Registros creados al enviar el carrito por WhatsApp · {orders.length} en total
          </p>
        </div>
      </div>

      <p className="text-xs text-gray-500 mb-6">
        El stock se descuenta al confirmar un pedido y se restaura si lo cancelás.
      </p>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      <div className="flex flex-wrap gap-2 mb-6">
        {FILTERS.map((option) => (
          <button
            key={option.value}
            onClick={() => setFilter(option.value)}
            className={`px-3 py-2 rounded-lg text-sm font-medium border transition-colors ${
              filter === option.value
                ? "bg-brand-blue text-white border-brand-blue"
                : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {visibleOrders.length === 0 && (
        <div className="text-center text-gray-500 py-16">
          <p>
            {orders.length === 0
              ? "Todavía no hay pedidos. Se registran cuando un cliente envía el carrito por WhatsApp."
              : "No hay pedidos con este estado."}
          </p>
        </div>
      )}

      <div className="space-y-4">
        {visibleOrders.map((order) => {
          const busy = busyId === order.id;
          return (
            <div
              key={order.id}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="font-mono font-semibold text-brand-black">
                    #{orderRef(order.id)}
                  </span>
                  <span
                    className={`px-2 py-1 text-xs font-medium rounded-full ${STATUS_BADGES[order.status] ?? "bg-gray-100 text-gray-500"}`}
                  >
                    {ORDER_STATUS_LABELS[order.status] ?? order.status}
                  </span>
                  {order.stock_applied && (
                    <span className="text-xs text-gray-400">Stock descontado</span>
                  )}
                </div>
                <span className="text-xs text-gray-500">{formatDate(order.created_at)}</span>
              </div>

              <div className="mt-4 space-y-2">
                {order.items.map((item, index) => (
                  <div
                    key={`${order.id}-${item.product_id}-${index}`}
                    className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm"
                  >
                    <span className="text-brand-black">
                      {item.name}{" "}
                      <span className="text-gray-500">× {item.quantity}</span>
                    </span>
                    <span className="text-gray-600">
                      {item.unit_price != null
                        ? `USD ${(item.unit_price * item.quantity).toFixed(2)}`
                        : "—"}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-4 text-sm">
                  <span className="px-2 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded-full">
                    {paymentLabel(order.payment_method)}
                  </span>
                  <span className="text-lg font-bold text-brand-black">
                    Total: USD {Number(order.total).toFixed(2)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {order.status === "pending" && (
                    <button
                      onClick={() => handleStatusChange(order, "confirmed")}
                      disabled={busy}
                      className="px-3 py-2 rounded-lg bg-brand-blue text-white text-sm font-medium hover:bg-brand-blue/90 transition-colors disabled:opacity-50"
                    >
                      Confirmar
                    </button>
                  )}
                  {order.status === "confirmed" && (
                    <button
                      onClick={() => handleStatusChange(order, "delivered")}
                      disabled={busy}
                      className="px-3 py-2 rounded-lg bg-green-600 text-white text-sm font-medium hover:bg-green-700 transition-colors disabled:opacity-50"
                    >
                      Marcar entregado
                    </button>
                  )}
                  {order.status !== "cancelled" && (
                    <button
                      onClick={() => handleStatusChange(order, "cancelled")}
                      disabled={busy}
                      className="px-3 py-2 rounded-lg border border-gray-200 text-red-600 text-sm font-medium hover:bg-red-50 transition-colors disabled:opacity-50"
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

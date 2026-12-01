"use client";

import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/components/CartProvider";
import { usePaymentMethod } from "@/components/PaymentProvider";
import { priceForMethod } from "@/lib/cart";
import { createOrder, newOrderId, orderRef } from "@/lib/orders";
import { whatsappLink } from "@/lib/whatsapp";

const CURRENCY_SYMBOLS: Record<string, string> = {
  bolivares: "USD",
  dolar: "USD",
  cashea: "USD",
};

export default function CartDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { items, remove, changeQuantity, clear, count, total } = useCart();
  const { paymentMethod } = usePaymentMethod();

  const buildMessage = (refId?: string) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const symbol = CURRENCY_SYMBOLS[paymentMethod] ?? "USD";
    const lines = [
      "Hola, me interesa comprar los siguientes productos:",
      "",
    ];

    items.forEach((item, index) => {
      const price = priceForMethod(item, paymentMethod);
      const subtotal = price != null ? price * item.quantity : null;
      lines.push(
        `${index + 1}. ${item.name} × ${item.quantity}${
          subtotal != null ? ` — ${symbol} ${subtotal.toFixed(2)}` : ""
        }`
      );
      lines.push(`   ${origin}${item.href}`);
    });

    lines.push("");
    lines.push(`Total: ${total.toFixed(2)} USD`);
    if (refId) {
      lines.push("");
      lines.push(`Referencia del pedido: ${orderRef(refId)}`);
    }
    lines.push("");
    lines.push("¿Podés confirmar disponibilidad y cómo pagar? Gracias.");

    return lines.join("\n");
  };

  const whatsappUrl = whatsappLink(buildMessage());

  const handleSend = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const id = newOrderId();
    void createOrder({
      id,
      items: items.map((item) => ({
        product_id: item.id,
        name: item.name,
        quantity: item.quantity,
        unit_price: priceForMethod(item, paymentMethod),
      })),
      paymentMethod,
      total,
    });
    window.open(whatsappLink(buildMessage(id)), "_blank", "noopener,noreferrer");
    onClose();
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end"
      role="dialog"
      aria-modal="true"
      aria-label="Carrito de compras"
    >
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-md bg-white rounded-t-3xl shadow-2xl p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-brand-black">Carrito ({count})</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-brand-black"
            aria-label="Cerrar carrito"
          >
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>

        {items.length === 0 ? (
          <div className="text-center text-gray-500 py-10">
            Tu carrito está vacío.
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-3 items-start"
                >
                  <div className="relative aspect-square w-16 h-16 flex-shrink-0 bg-brand-bg rounded-xl overflow-hidden">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="64px"
                      className="object-contain"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link
                      href={item.href}
                onClick={handleSend}
                      className="text-brand-black font-medium text-sm line-clamp-2 hover:underline"
                    >
                      {item.name}
                    </Link>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-brand-blue text-sm font-semibold">
                        {CURRENCY_SYMBOLS[paymentMethod] ?? "USD"}{" "}
                        {priceForMethod(item, paymentMethod)?.toFixed(2) ??
                          "—"}
                      </span>
                      <div className="flex items-center gap-1 text-sm text-gray-600">
                        <button
                          onClick={() => changeQuantity(item.id, -1)}
                          className="w-6 h-6 rounded-full border border-gray-200 hover:bg-gray-100 flex items-center justify-center text-xs font-bold"
                          aria-label={`Quitar ${item.name}`}
                        >
                          −
                        </button>
                        <span className="w-4 text-center">{item.quantity}</span>
                        <button
                          onClick={() => changeQuantity(item.id, 1)}
                          className="w-6 h-6 rounded-full border border-gray-200 hover:bg-gray-100 flex items-center justify-center text-xs font-bold"
                          aria-label={`Agregar ${item.name}`}
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <button
                      onClick={() => remove(item.id)}
                      className="text-xs text-gray-400 hover:text-red-600 mt-1"
                      aria-label={`Eliminar ${item.name} del carrito`}
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-100 pt-4">
              <div className="flex justify-between text-lg font-bold text-brand-black mb-2">
                <span>Total</span>
                <span>
                  {CURRENCY_SYMBOLS[paymentMethod] ?? "USD"} {total.toFixed(2)}
                </span>
              </div>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onClose}
                className="block w-full py-3 px-4 bg-brand-accent-green text-white text-center text-sm font-medium rounded-xl hover:bg-brand-accent-green/90 transition-colors"
              >
                Enviar carrito por WhatsApp
              </a>

              <button
                onClick={() => {
                  clear();
                  onClose();
                }}
                className="block w-full py-2 px-4 text-center text-sm text-gray-500 border border-gray-200 rounded-xl hover:bg-gray-50 mt-2"
              >
                Vaciar carrito
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

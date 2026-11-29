"use client";

import { PAYMENT_METHODS } from "@/lib/payment";
import { usePaymentMethod } from "@/components/PaymentProvider";

export default function BrandSwitch() {
  const { paymentMethod, setPaymentMethod } = usePaymentMethod();

  return (
    <div
      role="group"
      aria-label="Forma de pago"
      className="inline-flex items-center justify-center gap-0.5 p-0.5 bg-gray-100 rounded-lg border border-gray-200 sm:gap-1 sm:p-1 sm:rounded-xl"
    >
      {PAYMENT_METHODS.map(({ value, label }) => {
        const isActive = paymentMethod === value;
        return (
          <button
            key={value}
            type="button"
            onClick={() => setPaymentMethod(value)}
            aria-pressed={isActive}
            className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-all sm:px-4 sm:py-2 sm:rounded-lg sm:text-sm ${
              isActive
                ? "bg-brand-blue text-white shadow-sm"
                : "text-gray-600 hover:bg-gray-200"
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

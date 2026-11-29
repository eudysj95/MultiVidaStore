import type { ReactNode } from "react";
import { PaymentProvider } from "@/components/PaymentProvider";
import { CartProvider } from "@/components/CartProvider";
import SiteHeader from "@/components/SiteHeader";

export default function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <PaymentProvider>
      <CartProvider>
        <SiteHeader />
        {children}
      </CartProvider>
    </PaymentProvider>
  );
}

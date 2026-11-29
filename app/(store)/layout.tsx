import type { ReactNode } from "react";
import { PaymentProvider } from "@/components/PaymentProvider";
import { CartProvider } from "@/components/CartProvider";
import SiteHeader from "@/components/SiteHeader";
import StoreFooter from "@/components/StoreFooter";
import WhatsAppFloat from "@/components/WhatsAppFloat";

export default function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <PaymentProvider>
      <CartProvider>
        <SiteHeader />
        {children}
        <StoreFooter />
        <WhatsAppFloat />
      </CartProvider>
    </PaymentProvider>
  );
}

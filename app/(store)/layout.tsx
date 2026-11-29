import type { ReactNode } from "react";
import { PaymentProvider } from "@/components/PaymentProvider";
import SiteHeader from "@/components/SiteHeader";

export default function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <PaymentProvider>
      <SiteHeader />
      {children}
    </PaymentProvider>
  );
}

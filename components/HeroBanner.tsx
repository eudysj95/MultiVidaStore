import Image from "next/image";
import Link from "next/link";
import { whatsappLink } from "@/lib/whatsapp";

export default function HeroBanner() {
  return (
    <section className="w-full flex flex-col items-center justify-center">
      <Image
        src="/images/logo.png"
        alt="MultiVida Store"
        className="w-full aspect-[669/261] object-contain rounded-2xl"
        width={669}
        height={373}
        loading="eager"
        priority
      />
      <div className="mt-6 text-center">
        <h1 className="text-display text-white sm:text-display-lg">
          Electrodomésticos y tecnología al mejor precio
        </h1>
        <p className="mt-3 max-w-2xl text-base text-white/80 sm:text-lg">
          Precios en bolívares, dólares y Cashea. Tu compra se coordina
          directamente por WhatsApp.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/buscar"
            className="rounded-control bg-white px-6 py-3 font-semibold text-brand-blue-dark transition-colors hover:bg-white/90"
          >
            Ver productos
          </Link>
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-control bg-brand-whatsapp px-6 py-3 font-semibold text-white transition-colors hover:bg-brand-whatsapp-hover"
          >
            Consultar por WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}

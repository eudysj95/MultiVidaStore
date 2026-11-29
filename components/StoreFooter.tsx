import Image from "next/image";
import Link from "next/link";
import { WHATSAPP_NUMBER, whatsappLink } from "@/lib/whatsapp";

const phoneLabel = `+${WHATSAPP_NUMBER.slice(0, 2)} ${WHATSAPP_NUMBER.slice(2, 5)}-${WHATSAPP_NUMBER.slice(5, 8)}-${WHATSAPP_NUMBER.slice(8)}`;

export default async function StoreFooter() {
  "use cache";
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto bg-brand-blue-dark text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 sm:grid-cols-3 sm:px-6">
        <div>
          <Image
            src="/images/logo.png"
            alt="MultiVida Store"
            width={669}
            height={373}
            className="h-10 w-auto object-contain"
          />
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/70">
            Electrodomésticos y tecnología al mejor precio. Tus compras se
            coordinan directamente por WhatsApp.
          </p>
        </div>

        <nav aria-label="Tienda">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-white/90">
            Tienda
          </h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link
                href="/"
                className="text-white/70 transition-colors hover:text-white"
              >
                Inicio
              </Link>
            </li>
            <li>
              <Link
                href="/buscar"
                className="text-white/70 transition-colors hover:text-white"
              >
                Todos los productos
              </Link>
            </li>
            <li>
              <Link
                href="/como-comprar"
                className="text-white/70 transition-colors hover:text-white"
              >
                Cómo comprar
              </Link>
            </li>
          </ul>
        </nav>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-white/90">
            Contacto
          </h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/70 transition-colors hover:text-white"
              >
                WhatsApp {phoneLabel}
              </a>
            </li>
            <li className="text-white/70">
              Atención por mensaje directo
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <p className="mx-auto max-w-7xl px-4 py-4 text-xs text-white/60 sm:px-6">
          © {year} MultiVida Store. Todos los derechos reservados.
        </p>
      </div>
    </footer>
  );
}

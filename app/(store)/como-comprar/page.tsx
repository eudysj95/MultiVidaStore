import type { Metadata } from "next";
import Link from "next/link";
import { whatsappLink } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Cómo comprar",
  description:
    "Pasos para comprar en MultiVida Store: elige tus productos, arma el carrito y envía tu pedido por WhatsApp.",
};

const steps = [
  {
    title: "Explora el catálogo",
    description:
      "Busca el producto o navega por categorías. Los precios se muestran según el método de pago que elijas en la parte superior.",
  },
  {
    title: "Agrégalo al carrito",
    description:
      "Usa el botón “Agregar al carrito” y revisa tu carrito con el botón de la parte superior. Puedes cambiar cantidades antes de enviar.",
  },
  {
    title: "Envía tu pedido por WhatsApp",
    description:
      "Al enviar, se abre WhatsApp con el detalle de tu compra (productos, cantidades y total). También puedes consultar un producto sin carrito.",
  },
  {
    title: "Coordina el pago y la entrega",
    description:
      "Por WhatsApp confirmamos la disponibilidad, el monto final y cómo pagar. Todo se acuerda directamente contigo.",
  },
];

const faqs = [
  {
    question: "¿Los precios de la web son los finales?",
    answer:
      "Los precios se muestran en USD según el método de pago seleccionado (Bolívares, Dólar o Cashea). El monto en bolívares y cualquier detalle se confirma por WhatsApp.",
  },
  {
    question: "¿Cómo sé si un producto tiene stock?",
    answer:
      "Cada producto muestra su disponibilidad y stock. Aun así, la disponibilidad final la confirmamos por WhatsApp antes de cerrar la venta.",
  },
  {
    question: "¿Puedo consultar sin agregar al carrito?",
    answer:
      "Sí. En la página de cada producto hay un botón “Consultar por WhatsApp” que te lleva directo a la conversación.",
  },
];

export default function HowToBuyPage() {
  return (
    <div className="min-h-screen bg-brand-bg">
      <section className="w-full bg-brand-blue-dark px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-3xl font-bold text-white sm:text-4xl">
            Cómo comprar
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-white/80 sm:text-base">
            Tu compra se coordina por WhatsApp en cuatro pasos sencillos.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <ol className="space-y-4">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="rounded-2xl border border-brand-blue/10 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start gap-4">
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-blue text-sm font-bold text-white"
                >
                  {index + 1}
                </span>
                <div>
                  <h2 className="font-semibold text-brand-black">
                    {step.title}
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-gray-600">
                    {step.description}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-8 rounded-2xl border border-brand-blue/10 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-brand-black">Medios de pago</h2>
          <p className="mt-1 text-sm leading-relaxed text-gray-600">
            Aceptamos pagos en Bolívares, Dólar y Cashea. Cambia el método de
            pago en el encabezado para ver los precios de cada uno; el monto
            final se confirma contigo por WhatsApp.
          </p>
        </div>

        <div className="mt-8">
          <h2 className="text-lg font-bold text-brand-black">
            Preguntas frecuentes
          </h2>
          <dl className="mt-4 space-y-4">
            {faqs.map((faq) => (
              <div
                key={faq.question}
                className="rounded-2xl border border-brand-blue/10 bg-white p-5 shadow-sm"
              >
                <dt className="font-semibold text-brand-black">
                  {faq.question}
                </dt>
                <dd className="mt-1 text-sm leading-relaxed text-gray-600">
                  {faq.answer}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-10 flex flex-col items-center gap-3">
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-6 py-3 font-medium text-white transition-colors hover:bg-[#1fb855]"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
            </svg>
            Escribir por WhatsApp
          </a>
          <Link
            href="/buscar"
            className="text-sm font-medium text-brand-blue transition-colors hover:text-brand-blue/80"
          >
            Ver todos los productos
          </Link>
        </div>
      </main>
    </div>
  );
}

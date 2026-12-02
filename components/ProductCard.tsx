"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useSyncExternalStore } from "react";
import { useCart } from "@/components/CartProvider";
import type { ProductPrices } from "@/lib/cart";
import { whatsappLink } from "@/lib/whatsapp";

type Currency = "bolivares" | "dolar" | "cashea";

export type { Currency };

const CURRENCY_SYMBOLS: Record<Currency, string> = {
  bolivares: "USD",
  dolar: "USD",
  cashea: "USD",
};

const LOW_STOCK_THRESHOLD = 3;

interface ProductCardProps {
  id: string;
  name: string;
  price: number | null;
  oldPrice?: number;
  image: string;
  href?: string;
  currency?: Currency;
  prices?: ProductPrices | null;
  stock?: number | null;
}

export default function ProductCard({
  id,
  name,
  price,
  oldPrice,
  image,
  href,
  currency: currencyProp,
  prices,
  stock,
}: ProductCardProps) {
  const searchParams = useSearchParams();
  const currency = (currencyProp ||
    (searchParams.get("payment") as Currency) ||
    "bolivares") as Currency;
  const symbol = CURRENCY_SYMBOLS[currency] ?? "USD";
  const soldOut = stock != null && stock <= 0;
  const lowStock =
    stock != null && stock > 0 && stock <= LOW_STOCK_THRESHOLD;

  const imageSrc =
    image && (image.startsWith("https://") || image.startsWith("/"))
      ? image
      : "/images/categories/cafeteras.png";

  const { add } = useCart();
  const productHref = href || `/producto/${id}`;

  // Origen del sitio para armar links absolutos de WhatsApp. Se lee con
  // useSyncExternalStore: el snapshot del servidor ("") coincide con la
  // hidratación y tras montar se actualiza al origin real, sin mismatch.
  const origin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => ""
  );

  const priceLabel =
    price != null ? `${symbol} ${price.toFixed(2)}` : "Consultar precio";

  const productUrl = `${origin}${productHref}`;
  const message =
    price != null
      ? `Hola, me interesa el producto "${name}" a ${symbol} ${price.toFixed(2)}. Link: ${productUrl}`
      : `Hola, me interesa el producto "${name}". Link: ${productUrl}`;
  const whatsappUrl = whatsappLink(message);

  const handleAddToCart = () => {
    if (price == null) return;
    add({
      id,
      name,
      price,
      prices: prices ?? undefined,
      currency,
      image: imageSrc,
      href: productHref,
    });
  };

  return (
    <div className="group block">
      <div className="bg-white rounded-card overflow-hidden shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-300 flex flex-col h-full">
        <Link href={productHref} className="block flex-1">
          <div className="relative aspect-square overflow-hidden">
            <div className="absolute inset-4">
              <Image
                src={imageSrc}
                alt={name}
                className="object-contain group-hover:scale-105 transition-transform duration-300"
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              />
            </div>
            {soldOut && (
              <span className="absolute top-2 left-2 bg-brand-accent-red text-white text-xs font-bold px-2.5 py-1 rounded-full">
                Agotado
              </span>
            )}
            {lowStock && (
              <span className="absolute top-2 left-2 bg-amber-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">
                Últimas unidades
              </span>
            )}
            {oldPrice && price != null && (
              <span className="absolute top-2 right-2 bg-brand-black text-white text-xs font-bold px-2.5 py-1 rounded-full">
                -{Math.round(((oldPrice - price) / oldPrice) * 100)}%
              </span>
            )}
          </div>
          <div className="p-4 pb-2">
            <h3 className="font-semibold text-brand-black text-sm leading-tight line-clamp-2 mb-2">
              {name}
            </h3>
            <div className="flex items-baseline gap-2">
              <span className="font-bold text-brand-blue text-lg">
                {priceLabel}
              </span>
              {oldPrice && (
                <span className="text-gray-400 text-sm line-through">
                  {symbol} {oldPrice.toFixed(2)}
                </span>
              )}
            </div>
          </div>
        </Link>
        <div className="p-4 pt-0 space-y-2">
          {soldOut ? (
            <span
              aria-disabled="true"
              className="block w-full py-2.5 px-4 bg-gray-200 text-gray-500 text-center text-sm font-medium rounded-control cursor-not-allowed"
            >
              Sin stock
            </span>
          ) : (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full py-2.5 px-4 bg-brand-whatsapp text-white text-center text-sm font-medium rounded-control hover:bg-brand-whatsapp-hover transition-colors"
            >
              Consultar por WhatsApp
            </a>
          )}
          {price != null && !soldOut && (
            <button
              onClick={handleAddToCart}
              className="flex w-full items-center justify-center gap-2 py-2.5 px-4 border border-brand-blue/25 text-brand-blue text-center text-sm font-medium rounded-control hover:bg-brand-blue/5 transition-colors"
            >
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                  clipRule="evenodd"
                />
              </svg>
              Agregar al carrito
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

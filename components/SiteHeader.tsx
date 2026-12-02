"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import BrandSwitch from "@/components/BrandSwitch";
import { useCart } from "@/components/CartProvider";
import CartDrawer from "@/components/CartDrawer";

function SearchForm({ className = "" }: { className?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.get("q") ?? "";

  return (
    <form
      role="search"
      className={className}
      onSubmit={(event) => {
        event.preventDefault();
        const value = (
          new FormData(event.currentTarget).get("q") as string | null
        )?.trim();
        router.push(
          value ? `/buscar?q=${encodeURIComponent(value)}` : "/buscar"
        );
      }}
    >
      <div className="relative flex w-full items-center">
        <input
          key={query}
          name="q"
          type="search"
          defaultValue={query}
          placeholder="Buscar productos..."
          aria-label="Buscar productos"
          className="w-full rounded-control border border-gray-200 bg-white py-2.5 pl-4 pr-24 text-sm text-brand-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-blue/40"
        />
        <button
          type="submit"
          className="absolute right-1 rounded-control bg-brand-blue px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-brand-blue/90"
        >
          Buscar
        </button>
      </div>
    </form>
  );
}

export default function SiteHeader() {
  const { count, isOpen, openCart, closeCart } = useCart();

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-brand-blue/15 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-2.5 sm:gap-3 sm:px-6">
          <Link
            href="/"
            aria-label="MultiVida Store — Ir al inicio"
            className="shrink-0"
          >
            <Image
              src="/images/logo.png"
              alt="MultiVida Store"
              width={669}
              height={373}
              priority
              className="h-8 w-auto object-contain sm:h-11"
            />
          </Link>

          <SearchForm className="hidden flex-1 sm:mx-4 sm:block" />

          <div className="ml-auto sm:ml-0 flex items-center gap-2">
            <button
              onClick={openCart}
              className="relative p-2 text-brand-black hover:text-brand-blue transition-colors"
              aria-label={`Carrito (${count})`}
            >
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z"
                />
              </svg>
              {count > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex min-w-[16px] h-4 px-0.5 items-center justify-center rounded-full bg-red-600 text-white text-[10px] font-bold leading-none">
                  {count}
                </span>
              )}
            </button>
            <BrandSwitch />
          </div>
        </div>

        <SearchForm className="px-4 pb-3 sm:hidden" />
      </header>

      <CartDrawer open={isOpen} onClose={closeCart} />
    </>
  );
}

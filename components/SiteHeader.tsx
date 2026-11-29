"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import BrandSwitch from "@/components/BrandSwitch";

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
          className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-4 pr-24 text-sm text-brand-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-blue/40"
        />
        <button
          type="submit"
          className="absolute right-1 rounded-lg bg-brand-blue px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-brand-blue/90"
        >
          Buscar
        </button>
      </div>
    </form>
  );
}

export default function SiteHeader() {
  return (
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

        <div className="ml-auto sm:ml-0">
          <BrandSwitch />
        </div>
      </div>

      <SearchForm className="px-4 pb-3 sm:hidden" />
    </header>
  );
}

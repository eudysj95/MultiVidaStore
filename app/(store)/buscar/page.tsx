"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import ProductCard, { type Currency } from "@/components/ProductCard";
import { usePaymentMethod } from "@/components/PaymentProvider";
import { productPrices } from "@/lib/cart";
import { createClient } from "@/lib/supabase";

interface DbProduct {
  id: string;
  name: string;
  price_bs: number;
  price_usd: number | null;
  price_cashea: number | null;
  image_url: string | null;
  category: { name: string } | null;
}

const PAGE_SIZE = 24;

export default function SearchPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.get("q")?.trim() ?? "";
  const payment = usePaymentMethod().paymentMethod;
  const pageParam = Number(searchParams.get("page") ?? "1");
  const page =
    Number.isFinite(pageParam) && pageParam > 0 ? Math.floor(pageParam) : 1;
  const supabase = createClient();

  const [products, setProducts] = useState<DbProduct[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    // PostgREST usa comas y paréntesis como sintaxis del filtro `or`;
    // los quitamos para no romper la query con input del usuario.
    const safeQuery = query.replace(/[,()*%]/g, " ").trim();

    let cancelled = false;
    setLoading(true);

    const fetchProducts = async () => {
      const from = (page - 1) * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;
      let request = supabase
        .from("products")
        .select(
          "id, name, price_bs, price_usd, price_cashea, image_url, category:categories(name)",
          { count: "exact" }
        )
        .eq("is_active", true)
        .order("created_at", { ascending: false })
        .range(from, to);

      if (safeQuery) {
        request = request.or(
          `name.ilike.*${safeQuery}*,description.ilike.*${safeQuery}*`
        );
      }

      const { data, count } = await request;

      if (!cancelled) {
        setProducts((data as unknown as DbProduct[]) || []);
        setTotal(count ?? 0);
        setLoading(false);
      }
    };

    fetchProducts();

    return () => {
      cancelled = true;
    };
  }, [supabase, query, page]);

  const getPrice = (product: DbProduct): number | null => {
    if (payment === "cashea")
      return product.price_cashea != null
        ? Number(product.price_cashea)
        : product.price_usd != null
          ? Number(product.price_usd)
          : null;
    if (payment === "bolivares")
      return product.price_bs != null
        ? Number(product.price_bs)
        : product.price_usd != null
          ? Number(product.price_usd)
          : null;
    return product.price_usd != null ? Number(product.price_usd) : null;
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const goToPage = (next: number) => {
    const nextParams = new URLSearchParams(searchParams.toString());
    if (next <= 1) {
      nextParams.delete("page");
    } else {
      nextParams.set("page", String(next));
    }
    const queryString = nextParams.toString();
    router.push(`/buscar${queryString ? `?${queryString}` : ""}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-brand-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-2">
        <Link
          href="/"
          className="text-sm font-medium text-brand-blue hover:text-brand-blue/80 transition-colors"
        >
          ← Volver al inicio
        </Link>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
        <h1 className="text-2xl font-bold text-brand-black mb-6 mt-4">
          {query ? `Resultados para "${query}"` : "Todos los productos"}
        </h1>

        {loading ? (
          <div className="text-center text-gray-500 py-12">
            Cargando productos...
          </div>
        ) : products.length > 0 ? (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  id={product.id}
                  name={product.name}
                  price={getPrice(product)}
                  prices={productPrices(product)}
                  image={product.image_url || "/images/categories/cafeteras.png"}
                  currency={payment as Currency}
                  href={`/producto/${product.id}`}
                />
              ))}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-8">
              <p className="text-sm text-gray-600">
                Página {page} de {totalPages} · {total} productos
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => goToPage(page - 1)}
                  disabled={page <= 1}
                  className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Anterior
                </button>
                <button
                  onClick={() => goToPage(page + 1)}
                  disabled={page >= totalPages}
                  className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Siguiente
                </button>
              </div>
            </div>
          </>
        ) : total > 0 ? (
          <div className="text-center text-gray-500 py-12">
            <p>No hay resultados en esta página.</p>
            <button
              onClick={() => goToPage(1)}
              className="mt-2 text-brand-blue font-medium"
            >
              Volver a la primera página
            </button>
          </div>
        ) : (
          <div className="text-center text-gray-500 py-12">
            {query
              ? `No se encontraron productos para "${query}".`
              : "No hay productos todavía."}
          </div>
        )}
      </main>
    </div>
  );
}

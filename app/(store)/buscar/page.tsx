"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import ProductCard, { type Currency } from "@/components/ProductCard";
import { ProductGridSkeleton } from "@/components/Skeletons";
import { usePaymentMethod } from "@/components/PaymentProvider";
import { productPrice, productPrices } from "@/lib/cart";
import { trackEmptySearch } from "@/lib/searchAnalytics";
import { createClient } from "@/lib/supabase";

interface DbProduct {
  id: string;
  name: string;
  price_bs: number;
  price_usd: number | null;
  price_cashea: number | null;
  image_url: string | null;
  stock: number;
  category: { name: string } | null;
}

interface Category {
  id: string;
  name: string;
}

const PAGE_SIZE = 24;

const SORT_OPTIONS = [
  { value: "", label: "Más recientes" },
  { value: "precio-asc", label: "Precio: menor a mayor" },
  { value: "precio-desc", label: "Precio: mayor a menor" },
  { value: "nombre", label: "Nombre A-Z" },
] as const;

export default function SearchPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.get("q")?.trim() ?? "";
  const category = searchParams.get("cat") ?? "";
  const sort = searchParams.get("orden") ?? "";
  const payment = usePaymentMethod().paymentMethod;
  const pageParam = Number(searchParams.get("page") ?? "1");
  const page =
    Number.isFinite(pageParam) && pageParam > 0 ? Math.floor(pageParam) : 1;
  const supabase = createClient();

  const [products, setProducts] = useState<DbProduct[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    if (!supabase) return;

    let cancelled = false;

    const fetchCategories = async () => {
      const { data } = await supabase
        .from("categories")
        .select("id, name")
        .order("name", { ascending: true });
      if (!cancelled) setCategories((data as Category[] | null) ?? []);
    };

    fetchCategories();

    return () => {
      cancelled = true;
    };
  }, [supabase]);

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
          "id, name, price_bs, price_usd, price_cashea, image_url, stock, category:categories(name)",
          { count: "exact" }
        )
        .eq("is_active", true);

      if (category) {
        request = request.eq("category_id", category);
      }

      if (safeQuery) {
        request = request.or(
          `name.ilike.*${safeQuery}*,description.ilike.*${safeQuery}*`
        );
      }

      // price_bs siempre tiene valor y es la columna canónica; ordenar por el
      // precio del método activo no es posible en una sola query de PostgREST.
      if (sort === "precio-asc") {
        request = request.order("price_bs", { ascending: true });
      } else if (sort === "precio-desc") {
        request = request.order("price_bs", { ascending: false });
      } else if (sort === "nombre") {
        request = request.order("name", { ascending: true });
      } else {
        request = request.order("created_at", { ascending: false });
      }

      const { data, count } = await request.range(from, to);

      if (!cancelled) {
        const nextProducts = (data as unknown as DbProduct[]) || [];
        const nextCount = count ?? 0;
        setProducts(nextProducts);
        setTotal(nextCount);
        setLoading(false);

        if (safeQuery && nextCount === 0 && page === 1) {
          trackEmptySearch(query);
        }
      }
    };

    fetchProducts();

    return () => {
      cancelled = true;
    };
  }, [supabase, query, category, sort, page]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const activeCategoryName = categories.find((c) => c.id === category)?.name;

  const pushParams = (mutate: (params: URLSearchParams) => void) => {
    const nextParams = new URLSearchParams(searchParams.toString());
    mutate(nextParams);
    const queryString = nextParams.toString();
    router.push(`/buscar${queryString ? `?${queryString}` : ""}`);
  };

  const goToPage = (next: number) => {
    pushParams((params) => {
      if (next <= 1) {
        params.delete("page");
      } else {
        params.set("page", String(next));
      }
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Al cambiar filtro u orden volvemos a la primera página.
  const updateFilter = (key: string, value: string) => {
    pushParams((params) => {
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      params.delete("page");
    });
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
        <h1 className="text-2xl font-bold text-brand-black mt-4">
          {query ? `Resultados para "${query}"` : "Todos los productos"}
          {activeCategoryName ? ` en ${activeCategoryName}` : ""}
        </h1>

        <div className="mt-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 lg:mx-0 lg:px-0 lg:flex-wrap">
            <button
              onClick={() => updateFilter("cat", "")}
              aria-pressed={category === ""}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                category === ""
                  ? "border-brand-blue bg-brand-blue text-white"
                  : "border-gray-200 bg-white text-gray-700 hover:border-brand-blue hover:text-brand-blue"
              }`}
            >
              Todas
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => updateFilter("cat", cat.id)}
                aria-pressed={category === cat.id}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                  category === cat.id
                    ? "border-brand-blue bg-brand-blue text-white"
                    : "border-gray-200 bg-white text-gray-700 hover:border-brand-blue hover:text-brand-blue"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-2 text-sm text-gray-600 shrink-0">
            Ordenar por
            <select
              value={sort}
              onChange={(event) => updateFilter("orden", event.target.value)}
              className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm text-brand-black focus:outline-none focus:ring-2 focus:ring-brand-blue/40"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-6">
          {loading ? (
            <ProductGridSkeleton
              count={10}
              gridClassName="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6"
            />
          ) : products.length > 0 ? (
            <>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    id={product.id}
                    name={product.name}
                    price={productPrice(product, payment)}
                    prices={productPrices(product)}
                    image={product.image_url || "/images/categories/cafeteras.png"}
                    currency={payment as Currency}
                    href={`/producto/${product.id}`}
                    stock={product.stock}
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
              <p>
                {query
                  ? `No se encontraron productos para "${query}".`
                  : activeCategoryName
                    ? `No hay productos en ${activeCategoryName}.`
                    : "No hay productos todavía."}
              </p>
              {(query || category) && (
                <button
                  onClick={() =>
                    pushParams((params) => {
                      params.delete("q");
                      params.delete("cat");
                      params.delete("orden");
                      params.delete("page");
                    })
                  }
                  className="mt-2 text-brand-blue font-medium"
                >
                  Limpiar filtros
                </button>
              )}

              {categories.length > 0 && (
                <div className="mt-6">
                  <p className="text-sm mb-3">Explora por categoría:</p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {categories.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() =>
                          pushParams((params) => {
                            params.delete("q");
                            params.delete("orden");
                            params.delete("page");
                            params.set("cat", cat.id);
                          })
                        }
                        className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:border-brand-blue hover:text-brand-blue transition-colors"
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

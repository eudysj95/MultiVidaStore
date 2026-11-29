"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { usePaymentMethod } from "@/components/PaymentProvider";
import { useCart } from "@/components/CartProvider";
import Breadcrumbs from "@/components/Breadcrumbs";
import ProductCard from "@/components/ProductCard";
import { productPrices, type ProductPrices } from "@/lib/cart";
import { createClient } from "@/lib/supabase";
import { whatsappLink } from "@/lib/whatsapp";

type Currency = "bolivares" | "dolar" | "cashea";

const CURRENCY_SYMBOLS: Record<Currency, string> = {
  bolivares: "USD",
  dolar: "USD",
  cashea: "USD",
};

const PRICE_METHODS: { key: Currency; label: string }[] = [
  { key: "bolivares", label: "Bolívares" },
  { key: "dolar", label: "Dólar" },
  { key: "cashea", label: "Cashea" },
];

function priceRows(prices: ProductPrices): {
  key: Currency;
  label: string;
  value: number | null;
}[] {
  return PRICE_METHODS.map(({ key, label }) => ({
    key,
    label,
    value:
      key === "bolivares"
        ? prices.bolivares ?? prices.dolar
        : key === "cashea"
          ? prices.cashea ?? prices.dolar
          : prices.dolar,
  }));
}

interface Product {
  id: string;
  name: string;
  description: string | null;
  price_bs: number;
  price_usd: number | null;
  price_cashea: number | null;
  image_url: string | null;
  stock: number;
  is_active: boolean;
  category: { id: string; name: string } | null;
}

interface RelatedProduct {
  id: string;
  name: string;
  price_bs: number;
  price_usd: number | null;
  price_cashea: number | null;
  image_url: string | null;
  stock: number;
}

export default function ProductPage() {
  const params = useParams();
  const productId = params.id as string;
  const payment = usePaymentMethod().paymentMethod as Currency;
  const supabase = createClient();
  const { add } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [related, setRelated] = useState<RelatedProduct[]>([]);

  useEffect(() => {
    if (!supabase || !productId) {
      setLoading(false);
      return;
    }

    const fetchProduct = async () => {
      const { data, error } = await supabase
        .from("products")
        .select(
          "id, name, description, price_bs, price_usd, price_cashea, image_url, stock, is_active, category:categories(id, name)"
        )
        .eq("id", productId)
        .single();

      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }

      const raw = data as unknown as Product & {
        category:
          | { id: string; name: string }
          | { id: string; name: string }[]
          | null;
      };
      const category = Array.isArray(raw.category)
        ? raw.category[0] ?? null
        : raw.category;

      setProduct({ ...raw, category });
      setRelated([]);
      setLoading(false);

      if (category?.id) {
        const { data: relatedData } = await supabase
          .from("products")
          .select("id, name, price_bs, price_usd, price_cashea, image_url, stock")
          .eq("is_active", true)
          .eq("category_id", category.id)
          .neq("id", productId)
          .order("created_at", { ascending: false })
          .limit(4);

        setRelated((relatedData as RelatedProduct[] | null) ?? []);
      }
    };

    fetchProduct();
  }, [supabase, productId]);

  const prices = product ? productPrices(product) : null;
  const rows = prices ? priceRows(prices) : [];
  const price = rows.find((row) => row.key === payment)?.value ?? null;
  const symbol = CURRENCY_SYMBOLS[payment] ?? "USD";

  const imageSrc =
    product?.image_url &&
    (product.image_url.startsWith("https://") ||
      product.image_url.startsWith("/"))
      ? product.image_url
      : "/images/categories/cafeteras.png";

  const [productLink, setProductLink] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const load = async () => {
      await Promise.resolve();
      setProductLink(window.location.href);
    };
    load();
  }, []);

  const handleCopyLink = async () => {
    const url =
      productLink || (typeof window !== "undefined" ? window.location.href : "");
    if (!url) return;

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard puede fallar sin HTTPS o sin permiso; no rompemos la página.
    }
  };

  const message = product
    ? price != null
      ? `Hola, me interesa el producto "${product.name}" a ${symbol} ${price.toFixed(2)}.${product.description ? " " + product.description : ""} Link: ${productLink}`
      : `Hola, me interesa el producto "${product.name}". Link: ${productLink}`
    : "";
  const whatsappUrl = whatsappLink(message);

  const canAddToCart =
    product != null &&
    product.is_active &&
    product.stock > 0 &&
    price != null;

  const breadcrumbItems = [
    { label: "Inicio", href: "/" },
    ...(product?.category
      ? [
          {
            label: product.category.name,
            href: `/categoria/${product.category.id}`,
          },
        ]
      : []),
    ...(product
      ? [{ label: product.name }]
      : loading
        ? [{ label: "Cargando..." }]
        : []),
  ];

  const handleAddToCart = () => {
    if (!product || price == null) return;
    add({
      id: product.id,
      name: product.name,
      price,
      prices: productPrices(product),
      currency: payment,
      image: imageSrc,
      href: `/producto/${product.id}`,
    });
  };

  return (
    <div className="min-h-screen bg-brand-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-2">
        <Breadcrumbs items={breadcrumbItems} />
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8" aria-hidden="true">
            <div className="aspect-square bg-gray-100 rounded-2xl border border-gray-100 animate-pulse" />
            <div className="bg-white rounded-2xl border border-gray-100 p-6 sm:p-8 space-y-4">
              <div className="h-4 w-24 bg-gray-200 rounded animate-pulse" />
              <div className="h-8 w-3/4 bg-gray-200 rounded animate-pulse" />
              <div className="h-20 w-full bg-gray-200 rounded animate-pulse" />
              <div className="h-32 w-full bg-gray-100 rounded animate-pulse mt-8" />
              <div className="h-12 w-full bg-gray-200 rounded animate-pulse" />
            </div>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        ) : !product ? (
          <div className="text-center text-gray-500 py-12">
            Producto no encontrado.
          </div>
        ) : (
          <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="relative aspect-square bg-brand-bg rounded-2xl overflow-hidden border border-brand-blue/20 shadow-sm">
              <div className="absolute inset-0 flex items-center justify-center">
                <Image
                  src={imageSrc}
                  alt={product.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-contain max-h-[80vh] mx-auto"
                />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 p-6 sm:p-8 flex flex-col">
              {product.category && (
                <Link
                  href={`/categoria/${product.category.id}`}
                  className="text-xs font-medium text-brand-blue uppercase tracking-wider hover:text-brand-blue/80"
                >
                  {product.category.name}
                </Link>
              )}
              <h1 className="text-2xl sm:text-3xl font-bold text-brand-black mt-2">
                {product.name}
              </h1>
              <p className="text-gray-600 mt-3 leading-relaxed">
                {product.description || "Sin descripción."}
              </p>

              {/* Ficha técnica básica */}
              <div className="mt-8 border-t border-gray-100 pt-6">
                <h3 className="text-sm font-semibold text-brand-black mb-4">
                  Detalles
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="flex flex-col sm:col-span-2">
                    <span className="text-gray-500">Precios</span>
                    <div className="mt-1 flex flex-col gap-1.5">
                      {rows.map((row) => (
                        <div
                          key={row.key}
                          className={`flex items-center justify-between rounded-lg px-3 py-1.5 ${
                            row.key === payment
                              ? "bg-brand-blue/10 font-medium text-brand-blue"
                              : "bg-gray-50 text-brand-black"
                          }`}
                        >
                          <span>{row.label}</span>
                          <span>
                            {row.value != null
                              ? `USD ${row.value.toFixed(2)}`
                              : "Consultar"}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-gray-500">Estado</span>
                    <span className={!product.is_active ? "text-red-600 font-medium" : "text-green-600 font-medium"}>
                      {product.is_active ? "Disponible" : "No disponible"}
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-gray-500">Stock</span>
                    <span className="font-medium text-brand-black">
                      {product.stock} unidad(es)
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-gray-500">Categoría</span>
                    <span className="font-medium text-brand-black">
                      {product.category?.name ?? "Sin categoría"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3">
                <div className="flex flex-col sm:flex-row sm:items-end gap-3">
                  {canAddToCart ? (
                    <button
                      onClick={handleAddToCart}
                      disabled={!product.is_active || product.stock === 0}
                      className="flex-1 py-3 px-6 bg-brand-blue text-white text-center font-medium rounded-lg hover:bg-brand-blue/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Agregar al carrito
                    </button>
                  ) : null}
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-3 px-6 bg-brand-accent-green text-white text-center font-medium rounded-lg hover:bg-brand-accent-green/90 transition-colors"
                  >
                    Consultar por WhatsApp
                  </a>
                </div>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="py-2.5 px-6 border border-brand-blue/30 text-brand-blue text-center text-sm font-medium rounded-lg hover:bg-brand-blue/5 transition-colors"
                  aria-live="polite"
                >
                  {copied ? "¡Link copiado!" : "Copiar link del producto"}
                </button>
              </div>
            </div>
          </div>

          {related.length > 0 && (
            <section className="mt-12">
              <h2 className="text-xl font-bold text-brand-black mb-6">
                También te puede interesar
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {related.map((item) => {
                  const itemPrices = productPrices(item);
                  const itemPrice =
                    priceRows(itemPrices).find((row) => row.key === payment)
                      ?.value ?? null;
                  return (
                    <ProductCard
                      key={item.id}
                      id={item.id}
                      name={item.name}
                      price={itemPrice}
                      prices={itemPrices}
                      image={
                        item.image_url || "/images/categories/cafeteras.png"
                      }
                      currency={payment}
                      href={`/producto/${item.id}`}
                      stock={item.stock}
                    />
                  );
                })}
              </div>
            </section>
          )}
          </>
        )}
      </main>
    </div>
  );
}

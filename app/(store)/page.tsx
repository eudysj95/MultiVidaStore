"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import HeroBanner from "@/components/HeroBanner";
import CategoryCard from "@/components/CategoryCard";
import FeaturedCarousel from "@/components/FeaturedCarousel";
import ProductCard, { type Currency } from "@/components/ProductCard";
import {
  CategoryGridSkeleton,
  ProductGridSkeleton,
} from "@/components/Skeletons";
import { usePaymentMethod } from "@/components/PaymentProvider";
import { productPrice, productPrices } from "@/lib/cart";
import { createClient } from "@/lib/supabase";

interface Category {
  id: string;
  name: string;
  icon_url: string | null;
}

interface DbProduct {
  id: string;
  name: string;
  price_bs: number;
  price_usd: number | null;
  price_cashea: number | null;
  image_url: string | null;
  stock: number;
  category: { name: string } | null;
  is_featured?: boolean;
}

export default function Home() {
  const { paymentMethod: payment } = usePaymentMethod();
  const supabase = createClient();

  const [categories, setCategories] = useState<Category[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<DbProduct[]>([]);
  const [popularProducts, setPopularProducts] = useState<DbProduct[]>([]);
  const [loading, setLoading] = useState(supabase != null);

  useEffect(() => {
    if (!supabase) return;

    const fetchData = async () => {
      const [catRes, featuredRes, popularRes] = await Promise.all([
        supabase
          .from("categories")
          .select("id, name, icon_url")
          .order("name", { ascending: true }),
        supabase
          .from("products")
          .select(
            "id, name, price_bs, price_usd, price_cashea, image_url, stock, is_featured, category:categories(name)"
          )
          .eq("is_active", true)
          .eq("is_featured", true)
          .order("created_at", { ascending: false })
          .limit(8),
        supabase
          .from("products")
          .select(
            "id, name, price_bs, price_usd, price_cashea, image_url, stock, category:categories(name)"
          )
          .eq("is_active", true)
          .order("created_at", { ascending: false })
          .limit(12),
      ]);

      if (catRes.data) setCategories(catRes.data);

      const featured = (featuredRes.data as unknown as DbProduct[]) || [];
      setFeaturedProducts(featured);

      const featuredIds = new Set(featured.map((product) => product.id));
      const popular = ((popularRes.data as unknown as DbProduct[]) || [])
        .filter((product) => !featuredIds.has(product.id))
        .slice(0, 4);
      setPopularProducts(popular);

      setLoading(false);
    };

    fetchData();
  }, [supabase]);

  return (
    <div className="min-h-screen bg-brand-bg">
      <section className="w-full bg-brand-blue-dark px-4 py-8 sm:px-6 sm:py-10">
        <div className="mx-auto max-w-3xl">
          <div className="rounded-2xl bg-white p-3 shadow-lg shadow-black/10 sm:p-5">
            <HeroBanner />
          </div>
          <div className="mt-6 text-center">
            <h1 className="text-display text-white sm:text-display-lg">
              Electrodomésticos y tecnología al mejor precio
            </h1>
            <p className="mt-3 mx-auto max-w-2xl text-base text-white/80 sm:text-lg">
              Precios en bolívares, dólares y Cashea. Tu compra se coordina
              directamente por WhatsApp.
            </p>
          </div>
        </div>
      </section>

      <main className="w-full min-w-0 max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {loading ? (
          <div className="mb-12">
            <ProductGridSkeleton count={4} />
          </div>
        ) : (
          featuredProducts.length > 0 && (
            <div className="mb-12">
              <FeaturedCarousel
                products={featuredProducts.map((product) => ({
                  id: product.id,
                  name: product.name,
                  image:
                    product.image_url || "/images/categories/cafeteras.png",
                  href: `/producto/${product.id}`,
                }))}
              />
            </div>
          )
        )}

        <section>
          <h2 className="text-heading text-brand-black mb-6 sm:text-heading-lg">
            Categorías
          </h2>
          {loading ? (
            <CategoryGridSkeleton />
          ) : categories.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
              {categories.map((cat) => (
                <CategoryCard
                  key={cat.id}
                  name={cat.name}
                  image={
                    cat.icon_url
                      ? cat.icon_url.startsWith("http")
                        ? cat.icon_url
                        : `/images/categories/${cat.icon_url}`
                      : "/images/categories/cafeteras.png"
                  }
                  href={`/categoria/${cat.id}`}
                />
              ))}
            </div>
          ) : (
            <div className="text-center text-gray-500 py-8">No hay categorías todavía.</div>
          )}
        </section>

        {loading ? (
          <section className="mt-12">
            <div className="flex items-center justify-between gap-4 mb-6">
              <h2 className="text-heading text-brand-black sm:text-heading-lg">
                Productos populares
              </h2>
            </div>
            <ProductGridSkeleton count={4} />
          </section>
        ) : (
          popularProducts.length > 0 && (
            <section className="mt-12">
              <div className="flex items-center justify-between gap-4 mb-6">
                <h2 className="text-heading text-brand-black sm:text-heading-lg">
                  Productos populares
                </h2>
                <Link
                  href="/buscar"
                  className="shrink-0 px-4 py-2 rounded-control border border-brand-blue text-brand-blue text-sm font-medium hover:bg-brand-blue hover:text-white transition-colors"
                >
                  Ver todos los productos →
                </Link>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {popularProducts.map((product) => (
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
            </section>
          )
        )}
      </main>
    </div>
  );
}

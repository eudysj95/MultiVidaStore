import { cache } from "react";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export interface Product {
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

export interface RelatedProduct {
  id: string;
  name: string;
  price_bs: number;
  price_usd: number | null;
  price_cashea: number | null;
  image_url: string | null;
  stock: number;
}

const PRODUCT_FIELDS =
  "id, name, description, price_bs, price_usd, price_cashea, image_url, stock, is_active, category:categories(id, name)";

let client: SupabaseClient | null = null;

function getClient(): SupabaseClient | null {
  if (client) return client;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;

  client = createClient(url, key);
  return client;
}

export function siteBaseUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}

export const getProduct = cache(
  async (id: string): Promise<Product | null> => {
    const supabase = getClient();
    if (!supabase || !id) return null;

    const { data, error } = await supabase
      .from("products")
      .select(PRODUCT_FIELDS)
      .eq("id", id)
      .maybeSingle();

    if (error) {
      // 22P02: id inválido para el tipo de columna; se trata como no encontrado.
      if (error.code === "22P02" || error.code === "PGRST116") return null;
      throw new Error(error.message);
    }
    if (!data) return null;

    const raw = data as unknown as Product & {
      category:
        | { id: string; name: string }
        | { id: string; name: string }[]
        | null;
    };
    const category = Array.isArray(raw.category)
      ? raw.category[0] ?? null
      : raw.category;

    return { ...raw, category };
  }
);

export const getRelatedProducts = cache(
  async (categoryId: string, excludeId: string): Promise<RelatedProduct[]> => {
    const supabase = getClient();
    if (!supabase || !categoryId) return [];

    const { data, error } = await supabase
      .from("products")
      .select("id, name, price_bs, price_usd, price_cashea, image_url, stock")
      .eq("is_active", true)
      .eq("category_id", categoryId)
      .neq("id", excludeId)
      .order("created_at", { ascending: false })
      .limit(4);

    if (error) return [];
    return (data as RelatedProduct[] | null) ?? [];
  }
);

function absoluteUrl(pathOrUrl: string, baseUrl: string): string {
  if (/^https?:\/\//.test(pathOrUrl)) return pathOrUrl;
  return `${baseUrl}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;
}

export function productShareImage(product: Product, baseUrl: string): string {
  const raw = product.image_url;
  if (raw && (raw.startsWith("https://") || raw.startsWith("/"))) {
    return absoluteUrl(raw, baseUrl);
  }
  return absoluteUrl("/images/logo.png", baseUrl);
}

export function productJsonLd(product: Product, baseUrl: string) {
  const url = `${baseUrl}/producto/${product.id}`;
  const price = product.price_usd ?? product.price_bs;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    ...(product.description ? { description: product.description } : {}),
    image: [productShareImage(product, baseUrl)],
    url,
    sku: product.id,
    ...(product.category ? { category: product.category.name } : {}),
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "USD",
      price: Number(price ?? 0).toFixed(2),
      availability:
        product.is_active && product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
    },
  };
}

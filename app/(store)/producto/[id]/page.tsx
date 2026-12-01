import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductDetail from "@/components/ProductDetail";
import { ProductDetailSkeleton } from "@/components/Skeletons";
import {
  getProduct,
  getRelatedProducts,
  productJsonLd,
  productShareImage,
  siteBaseUrl,
} from "@/lib/products";

export async function generateMetadata({
  params,
}: PageProps<"/producto/[id]">): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) {
    return {
      title: "Producto no encontrado",
      robots: { index: false, follow: true },
    };
  }

  const baseUrl = siteBaseUrl();
  const description = (
    product.description?.trim() ||
    `${product.name} disponible en MultiVida Store. Consulta por WhatsApp.`
  ).slice(0, 160);
  const image = productShareImage(product, baseUrl);

  return {
    title: product.name,
    description,
    alternates: {
      canonical: `/producto/${product.id}`,
    },
    openGraph: {
      type: "website",
      title: product.name,
      description,
      url: `/producto/${product.id}`,
      siteName: "MultiVida Store",
      locale: "es_VE",
      images: [{ url: image, alt: product.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: product.name,
      description,
      images: [image],
    },
    robots: product.is_active
      ? { index: true, follow: true }
      : { index: false, follow: true },
  };
}

async function ProductContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();

  const related = product.category
    ? await getRelatedProducts(product.category.id, product.id)
    : [];

  const jsonLd = productJsonLd(product, siteBaseUrl());

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <ProductDetail product={product} related={related} />
    </>
  );
}

export default function ProductPage({ params }: PageProps<"/producto/[id]">) {
  return (
    <Suspense fallback={<ProductDetailSkeleton />}>
      <ProductContent params={params} />
    </Suspense>
  );
}

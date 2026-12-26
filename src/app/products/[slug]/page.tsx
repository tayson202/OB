import { notFound } from "next/navigation";
import { getProductBySlug, getProducts } from "@/lib/catalog/repository";
import { ProductDetailClient } from "@/components/catalog/ProductDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { data: product } = await getProductBySlug(slug);
  if (!product) return { title: "Garment Not Found" };
  return {
    title: product.name,
    description: product.subtitle ?? product.description,
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ data: product }, { data: allProducts }] = await Promise.all([
    getProductBySlug(slug),
    getProducts(),
  ]);

  if (!product) {
    notFound();
  }

  const related = allProducts
    .filter((p) => p.id !== product.id)
    .slice(0, 3);

  return <ProductDetailClient product={product} relatedProducts={related} />;
}

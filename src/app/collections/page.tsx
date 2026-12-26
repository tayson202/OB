import { getCategories, getProducts } from "@/lib/catalog/repository";
import { CollectionsClient } from "@/components/catalog/CollectionsClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "3D Collections Gallery",
  description:
    "Browse KHORA numbered capsules and inspect architectural outerwear in real-time 3D.",
};

export default async function CollectionsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; featured?: string }>;
}) {
  const params = await searchParams;
  const [{ data: categories }, { data: products }] = await Promise.all([
    getCategories(),
    getProducts(),
  ]);

  return (
    <CollectionsClient
      categories={categories}
      products={products}
      initialCategory={params.category ?? "all"}
      initialFeatured={params.featured === "true"}
    />
  );
}

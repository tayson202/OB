import { getCategories, getProducts } from "@/lib/catalog/repository";
import { HomeExperience } from "@/components/home/HomeExperience";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [{ data: categories }, { data: featuredProducts }] = await Promise.all([
    getCategories(),
    getProducts({ featuredOnly: true }),
  ]);

  return (
    <HomeExperience
      categories={categories}
      featuredProducts={featuredProducts}
    />
  );
}

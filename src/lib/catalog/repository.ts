import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  buildSeedProductsWithDetails,
  SEED_CATEGORIES,
} from "@/lib/catalog/seed-data";
import { isSupabaseConfigured } from "@/lib/utils";
import type {
  CategoryRecord,
  ProductWithDetails,
} from "@/types/database";

export interface ProductQueryOptions {
  categorySlug?: string;
  search?: string;
  featuredOnly?: boolean;
  sort?: "featured" | "price-asc" | "price-desc" | "newest";
}

export async function getCategories(): Promise<{
  data: CategoryRecord[];
  source: "supabase" | "seed";
}> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      if (supabase) {
        const { data, error } = await supabase
          .from("categories")
          .select("*")
          .eq("is_active", true)
          .order("sort_order", { ascending: true });
        if (!error && data && data.length > 0) {
          return { data: data as CategoryRecord[], source: "supabase" };
        }
      }
    } catch {
      // Fallback only if Supabase is temporarily unreachable
    }
  }
  return { data: SEED_CATEGORIES, source: "seed" };
}

export async function getProducts(
  options: ProductQueryOptions = {}
): Promise<{ data: ProductWithDetails[]; source: "supabase" | "seed" }> {
  let products: ProductWithDetails[] = [];
  let source: "supabase" | "seed" = "seed";

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      if (supabase) {
        const { data, error } = await supabase
          .from("products")
          .select(
            `
            *,
            category:categories(*),
            variants:product_variants(*),
            images:product_images(*)
          `
          )
          .eq("is_active", true);

        if (!error && data) {
          products = (data as ProductWithDetails[]).map((p) => ({
            ...p,
            variants: (p.variants ?? []).filter((v) => v.is_active),
            images: [...(p.images ?? [])].sort(
              (a, b) => a.sort_order - b.sort_order
            ),
          }));
          source = "supabase";
        }
      }
    } catch {
      products = [];
    }
  }

  if (source === "seed" && products.length === 0) {
    products = buildSeedProductsWithDetails();
  }

  let filtered = products;

  if (options.featuredOnly) {
    filtered = filtered.filter((p) => p.featured);
  }

  if (options.categorySlug && options.categorySlug !== "all") {
    filtered = filtered.filter(
      (p) => p.category?.slug === options.categorySlug
    );
  }

  if (options.search && options.search.trim().length > 0) {
    const q = options.search.trim().toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.subtitle?.toLowerCase().includes(q) ?? false) ||
        p.description.toLowerCase().includes(q) ||
        (p.material_composition?.toLowerCase().includes(q) ?? false) ||
        p.sku.toLowerCase().includes(q)
    );
  }

  switch (options.sort) {
    case "price-asc":
      filtered = [...filtered].sort(
        (a, b) => a.base_price_cents - b.base_price_cents
      );
      break;
    case "price-desc":
      filtered = [...filtered].sort(
        (a, b) => b.base_price_cents - a.base_price_cents
      );
      break;
    case "newest":
      filtered = [...filtered].sort((a, b) =>
        b.created_at.localeCompare(a.created_at)
      );
      break;
    case "featured":
    default:
      filtered = [...filtered].sort((a, b) => {
        const dateDiff = b.created_at.localeCompare(a.created_at);
        if (dateDiff !== 0) return dateDiff;
        return Number(b.featured) - Number(a.featured);
      });
      break;
  }

  return { data: filtered, source };
}

export async function getProductBySlug(
  slug: string
): Promise<{ data: ProductWithDetails | null; source: "supabase" | "seed" }> {
  const { data, source } = await getProducts();
  const match = data.find((p) => p.slug === slug) ?? null;
  return { data: match, source };
}

export function getCatalogPrimaryImage(product: ProductWithDetails): string {
  const primary =
    product.images.find((i) => i.is_primary) ?? product.images[0];
  return primary?.url ?? "/images/capsule-obsidian.jpg";
}

export function getUniqueFinishes(product: ProductWithDetails) {
  const map = new Map<
    string,
    {
      finish_key: string;
      color_name: string;
      color_hex: string;
      material_params: ProductWithDetails["variants"][number]["material_params"];
      price_override_cents: number | null;
    }
  >();

  for (const v of product.variants) {
    if (!map.has(v.finish_key)) {
      map.set(v.finish_key, {
        finish_key: v.finish_key,
        color_name: v.color_name,
        color_hex: v.color_hex,
        material_params: v.material_params,
        price_override_cents: v.price_override_cents,
      });
    }
  }
  return Array.from(map.values());
}

export function getTotalProductStock(product: ProductWithDetails): number {
  return product.variants.reduce((acc, v) => acc + v.stock_quantity, 0);
}

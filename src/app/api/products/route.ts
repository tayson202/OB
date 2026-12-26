import { NextRequest, NextResponse } from "next/server";
import { getProducts } from "@/lib/catalog/repository";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? undefined;
  const categorySlug = searchParams.get("category") ?? undefined;
  const featuredOnly = searchParams.get("featured") === "true";
  const sort = (searchParams.get("sort") ?? "featured") as
    | "featured"
    | "price-asc"
    | "price-desc"
    | "newest";

  const { data, source } = await getProducts({
    search: q,
    categorySlug,
    featuredOnly,
    sort,
  });

  return NextResponse.json({ products: data, source });
}

import { notFound } from "next/navigation";
import { api } from "@/lib/api";
import ProductDetail from "@/components/ProductDetail";

export const dynamic = "force-dynamic";

async function load(slug) {
  try {
    return await api.get(`/api/products/${slug}`);
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }) {
  const data = await load(params.slug);
  if (!data) return { title: "AuraMart" };
  return {
    title: `${data.product.name} — AuraMart`,
    description: data.product.summary,
  };
}

export default async function ProductPage({ params }) {
  const data = await load(params.slug);
  if (!data) notFound();
  return <ProductDetail product={data.product} related={data.related} />;
}

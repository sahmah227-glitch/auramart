import Link from "next/link";
import { api } from "@/lib/api";
import ProductCard from "@/components/ProductCard";

export const dynamic = "force-dynamic";

async function load() {
  const [fresh, best, deals, facets] = await Promise.all([
    api.get("/api/products?new=true&limit=8").catch(() => ({ items: [] })),
    api.get("/api/products?sort=best&limit=4").catch(() => ({ items: [] })),
    api.get("/api/products?sale=true&limit=4").catch(() => ({ items: [] })),
    api.get("/api/facets").catch(() => ({ categories: [] })),
  ]);
  return { fresh, best, deals, facets };
}

function Section({ title, href, action, children }) {
  return (
    <section className="shell py-8">
      <div className="mb-4 flex items-end justify-between">
        <h2 className="text-[20px] font-extrabold tracking-[-0.01em]">{title}</h2>
        <Link href={href} className="text-[13px] font-semibold text-body hover:text-ink hover:underline">
          {action}
        </Link>
      </div>
      {children}
    </section>
  );
}

export default async function HomePage() {
  const { fresh, best, deals, facets } = await load();
  const categories = facets.categories || [];

  return (
    <>
      <div className="border-b border-line bg-wash">
        <div className="shell grid grid-cols-2 gap-3 py-3 sm:grid-cols-4">
          {[
            ["Free delivery", "On orders over EGP 2,000"],
            ["30-day returns", "Unworn, tags on"],
            ["Cash on delivery", "Anywhere in Egypt"],
            ["Free repairs", "For the life of the piece"],
          ].map(([title, sub]) => (
            <div key={title} className="flex items-start gap-2">
              <span className="mt-1 inline-block h-1.5 w-1.5 rounded-full bg-deal" />
              <p className="text-[12px] leading-tight">
                <span className="font-bold text-ink">{title}</span>
                <span className="block text-muted">{sub}</span>
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="shell pt-5">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/shop?category=${c.slug}`}
              className="whitespace-nowrap rounded-full border border-line px-3.5 py-1.5 text-[13px] font-medium text-body hover:border-ink hover:text-ink"
            >
              {c.name} <span className="text-muted">{c.count}</span>
            </Link>
          ))}
          <Link
            href="/shop?sale=true"
            className="whitespace-nowrap rounded-full bg-deal px-3.5 py-1.5 text-[13px] font-semibold text-white"
          >
            Sale
          </Link>
        </div>
      </div>

      <Section title="New in" href="/shop?new=true" action="See all new in">
        <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-4">
          {(fresh.items || []).map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </Section>

      {deals.items?.length > 0 && (
        <div className="mt-4 bg-wash py-2">
          <Section title="Deals this week" href="/shop?sale=true" action="All reductions">
            <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-4">
              {deals.items.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          </Section>
        </div>
      )}

      <Section title="Best sellers" href="/shop?sort=best" action="Shop best sellers">
        <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-4">
          {(best.items || []).map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </Section>

      <section className="shell py-10">
        <div className="rounded-card border border-line p-6">
          <h2 className="text-[18px] font-extrabold">Shop by category</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={`/shop?category=${c.slug}`}
                className="group rounded-card border border-line px-4 py-6 text-center hover:border-ink"
              >
                <p className="text-[14px] font-bold">{c.name}</p>
                <p className="mt-1 text-[12px] text-muted">{c.count} pieces</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

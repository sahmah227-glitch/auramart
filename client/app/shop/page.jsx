"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { api, money } from "@/lib/api";
import ProductCard from "@/components/ProductCard";

function FilterPanels({ facets, activeCategory, activeSizes, activeColours, params, update, toggleMulti, clearAll, activeFilters }) {
  const [showAllColours, setShowAllColours] = useState(false);
  const colours = facets?.colours || [];
  const visibleColours = showAllColours ? colours : colours.slice(0, 8);

  return (
    <>
      <div className="rounded-card border border-line p-4">
        <p className="text-[13px] font-bold">Category</p>
        <ul className="mt-2 space-y-1.5 text-[13px]">
          <li>
            <button
              type="button"
              onClick={() => update("category", "")}
              className={!activeCategory ? "font-semibold text-ink" : "text-body hover:text-ink"}
            >
              All clothing
            </button>
          </li>
          {facets?.categories?.map((c) => (
            <li key={c.slug}>
              <button
                type="button"
                onClick={() => update("category", c.slug)}
                className={activeCategory === c.slug ? "font-semibold text-ink" : "text-body hover:text-ink"}
              >
                {c.name} <span className="text-muted">({c.count})</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-card border border-line p-4">
        <p className="text-[13px] font-bold">Size</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {facets?.sizes?.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => toggleMulti("size", s)}
              className={`min-w-9 rounded border px-2 py-1 text-[12px] font-medium ${
                activeSizes.includes(s) ? "border-ink bg-ink text-white" : "border-line text-body"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-card border border-line p-4">
        <p className="text-[13px] font-bold">Colour</p>
        <ul className="mt-2 space-y-1.5 text-[13px]">
          {visibleColours.map((c) => (
            <li key={c.name}>
              <button
                type="button"
                onClick={() => toggleMulti("colour", c.name)}
                className={`flex items-center gap-2 ${activeColours.includes(c.name) ? "font-semibold text-ink" : "text-body hover:text-ink"}`}
              >
                <span
                  className={`h-3.5 w-3.5 rounded-full ring-1 ring-line ${activeColours.includes(c.name) ? "ring-2 ring-ink" : ""}`}
                  style={{ background: c.hex }}
                />
                {c.name}
              </button>
            </li>
          ))}
        </ul>
        {colours.length > 8 && (
          <button
            type="button"
            onClick={() => setShowAllColours((v) => !v)}
            className="mt-2 text-[12px] font-semibold text-ink underline underline-offset-2"
          >
            {showAllColours ? "Show fewer" : `Show all ${colours.length} colours`}
          </button>
        )}
      </div>

      <div className="rounded-card border border-line p-4">
        <p className="text-[13px] font-bold">Price</p>
        <div className="mt-2 flex items-center gap-2">
          <input
            type="number"
            inputMode="numeric"
            placeholder={String(facets?.price?.min || 0)}
            defaultValue={params.get("min") || ""}
            onBlur={(e) => update("min", e.target.value)}
            className="w-full rounded border border-line px-2 py-1.5 text-[13px] focus:border-ink focus:outline-none"
          />
          <span className="text-muted">–</span>
          <input
            type="number"
            inputMode="numeric"
            placeholder={String(facets?.price?.max || 0)}
            defaultValue={params.get("max") || ""}
            onBlur={(e) => update("max", e.target.value)}
            className="w-full rounded border border-line px-2 py-1.5 text-[13px] focus:border-ink focus:outline-none"
          />
        </div>
        <p className="mt-2 text-[11px] text-muted">
          {money(facets?.price?.min || 0)} – {money(facets?.price?.max || 0)}
        </p>
      </div>

      {activeFilters > 0 && (
        <button type="button" onClick={clearAll} className="text-[13px] font-semibold text-deal">
          Clear all filters
        </button>
      )}
    </>
  );
}

function ShopInner() {
  const params = useSearchParams();
  const router = useRouter();

  const [facets, setFacets] = useState(null);
  const [data, setData] = useState({ items: [], total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const query = useMemo(() => {
    const p = new URLSearchParams();
    for (const key of ["category", "q", "sort", "size", "colour", "min", "max", "page", "new", "sale"]) {
      const v = params.get(key);
      if (v) p.set(key, v);
    }
    p.set("limit", "24");
    return p;
  }, [params]);

  useEffect(() => {
    api.get("/api/facets").then(setFacets).catch(() => setFacets({ categories: [], sizes: [], colours: [], price: {} }));
  }, []);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/api/products?${query.toString()}`)
      .then(setData)
      .catch(() => setData({ items: [], total: 0, pages: 1 }))
      .finally(() => setLoading(false));
  }, [query]);

  const update = useCallback(
    (key, value) => {
      const next = new URLSearchParams(params.toString());
      if (!value) next.delete(key);
      else next.set(key, value);
      if (key !== "page") next.delete("page");
      router.push(`/shop?${next.toString()}`, { scroll: false });
    },
    [params, router]
  );

  function toggleMulti(key, value) {
    const current = (params.get(key) || "").split(",").filter(Boolean);
    const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
    update(key, next.join(","));
  }

  const activeCategory = params.get("category") || "";
  const activeSizes = (params.get("size") || "").split(",").filter(Boolean);
  const activeColours = (params.get("colour") || "").split(",").filter(Boolean);
  const sort = params.get("sort") || "new";
  const sale = params.get("sale") === "true";
  const isNew = params.get("new") === "true";
  const activeFilters =
    activeSizes.length + activeColours.length + (params.get("min") || params.get("max") ? 1 : 0) + (sale ? 1 : 0) + (isNew ? 1 : 0);

  const heading = params.get("q")
    ? `Results for “${params.get("q")}”`
    : sale
    ? "Sale"
    : isNew
    ? "New in"
    : activeCategory
    ? facets?.categories?.find((c) => c.slug === activeCategory)?.name || "Shop"
    : "All clothing";

  const filterProps = {
    facets,
    activeCategory,
    activeSizes,
    activeColours,
    params,
    update,
    toggleMulti,
    activeFilters,
    clearAll: () => {
      router.push("/shop");
      setShowFilters(false);
    },
  };

  return (
    <div className="shell py-6">
      <nav className="mb-4 flex items-center gap-1.5 text-[12px] text-muted">
        <Link href="/" className="hover:text-ink">Home</Link>
        <span>/</span>
        <span className="text-ink">{heading}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-40 space-y-6">
            <FilterPanels {...filterProps} />
          </div>
        </aside>

        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-[22px] font-extrabold tracking-[-0.01em]">{heading}</h1>
              <p className="mt-0.5 text-[13px] text-muted">{data.total} products</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowFilters((v) => !v)}
                className="flex items-center gap-1.5 rounded-card border border-line px-3 py-1.5 text-[13px] font-semibold lg:hidden"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M4 6h16M7 12h10M10 18h4" strokeLinecap="round" />
                </svg>
                Filters{activeFilters > 0 ? ` (${activeFilters})` : ""}
              </button>
              <label className="flex items-center gap-2 text-[13px]">
                <span className="hidden text-muted sm:inline">Sort</span>
                <select
                  value={sort}
                  onChange={(e) => update("sort", e.target.value)}
                  className="rounded-card border border-line px-2 py-1.5 text-[13px] focus:border-ink focus:outline-none"
                >
                  <option value="new">Newest</option>
                  <option value="best">Best selling</option>
                  <option value="price-asc">Price: low to high</option>
                  <option value="price-desc">Price: high to low</option>
                  <option value="name">Name A–Z</option>
                </select>
              </label>
            </div>
          </div>

          {showFilters && (
            <div className="mb-5 space-y-4 rounded-card border border-line bg-white p-4 lg:hidden">
              <FilterPanels {...filterProps} />
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-[4/5] rounded-card bg-wash" />
                  <div className="mt-2 h-3 w-2/3 rounded bg-wash" />
                </div>
              ))}
            </div>
          ) : data.items.length === 0 ? (
            <div className="rounded-card border border-line p-12 text-center">
              <p className="text-[16px] font-bold">No products match those filters.</p>
              <p className="mt-1 text-[13px] text-muted">Try a wider price range, or clear the filters.</p>
              <Link href="/shop" className="btn-ink mt-5">Clear filters</Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-4">
              {data.items.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          )}

          {data.pages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-2">
              {Array.from({ length: data.pages }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => update("page", String(i + 1))}
                  className={`h-9 w-9 rounded-card border text-[13px] ${
                    Number(params.get("page") || 1) === i + 1 ? "border-ink bg-ink text-white" : "border-line"
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="shell py-20 text-[13px] text-muted">Loading products…</div>}>
      <ShopInner />
    </Suspense>
  );
}

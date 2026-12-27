"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { cartActions } from "@/lib/store";
import { money } from "@/lib/api";
import ProductCard from "@/components/ProductCard";

export default function ProductDetail({ product, related }) {
  const dispatch = useDispatch();
  const [image, setImage] = useState(0);
  const [colour, setColour] = useState(product.colours[0]?.name || "");
  const [size, setSize] = useState("");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState("details");

  const selected = useMemo(() => product.sizes.find((s) => s.label === size), [product.sizes, size]);
  const soldOut = selected ? selected.stock === 0 : false;
  const stock = (product.sizes || []).reduce((n, s) => n + s.stock, 0);
  const off = product.compareAt
    ? Math.round(((product.compareAt - product.price) / product.compareAt) * 100)
    : 0;

  function add() {
    if (!size) {
      setError("Choose a size first.");
      return;
    }
    if (soldOut) {
      setError("That size has gone. Try another.");
      return;
    }
    dispatch(
      cartActions.add({
        slug: product.slug,
        name: product.name,
        price: product.price,
        image: product.images[0],
        size,
        colour,
        qty,
      })
    );
    setError("");
    setAdded(true);
    setTimeout(() => setAdded(false), 2600);
  }

  const rows = [
    { id: "details", title: "Details", body: product.description },
    { id: "fit", title: "Fit & sizing", body: `${product.fit} ${product.composition}` },
    { id: "care", title: "Care", body: product.care },
    {
      id: "delivery",
      title: "Delivery & returns",
      body: "Cairo & Giza 2-3 working days, EGP 60, free over EGP 2,000. Other governorates 3-5 days, EGP 90. Thirty days to return, unworn, with the tag on.",
    },
  ];

  return (
    <>
      <div className="border-b border-line">
        <nav className="shell flex items-center gap-1.5 py-3 text-[12px] text-muted">
          <Link href="/" className="hover:text-ink">Home</Link>
          <span>/</span>
          <Link href={`/shop?category=${product.category}`} className="capitalize hover:text-ink">
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-ink">{product.name}</span>
        </nav>
      </div>

      <div className="shell grid gap-8 py-6 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-12 lg:py-8">
        <div>
          <div className="relative overflow-hidden rounded-card border border-line bg-wash">
            <div className="aspect-[4/5] w-full">
              <img src={product.images[image]} alt={product.name} className="h-full w-full object-cover" />
            </div>
            {off > 0 && (
              <span className="absolute left-3 top-3 rounded bg-deal px-2 py-1 text-[12px] font-bold text-white">
                −{off}%
              </span>
            )}
          </div>
          {product.images.length > 1 && (
            <div className="mt-3 flex gap-2">
              {product.images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setImage(i)}
                  aria-label={`Image ${i + 1}`}
                  className={`relative h-[76px] w-[60px] overflow-hidden rounded-card border-2 ${
                    i === image ? "border-ink" : "border-transparent hover:border-line"
                  }`}
                >
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="lg:sticky lg:top-40">
            <h1 className="text-[24px] font-extrabold leading-tight tracking-[-0.01em] sm:text-[28px]">
              {product.name}
            </h1>
            <p className="mt-2 text-[13px] leading-relaxed text-body">{product.summary}</p>

            <div className="mt-4 flex flex-wrap items-baseline gap-2.5">
              <span className="text-[26px] font-extrabold tabular-nums">{money(product.price)}</span>
              {product.compareAt && (
                <>
                  <span className="text-[15px] text-muted line-through tabular-nums">{money(product.compareAt)}</span>
                  <span className="rounded bg-deal/10 px-1.5 py-0.5 text-[12px] font-bold text-deal">
                    Save {money(product.compareAt - product.price)}
                  </span>
                </>
              )}
            </div>
            <p className="mt-1 text-[12px] text-muted">Price includes VAT. Delivery calculated at checkout.</p>

            <p className={`mt-3 text-[12px] font-semibold ${stock === 0 ? "text-deal" : stock <= 6 ? "text-deal" : "text-good"}`}>
              {stock === 0 ? "Out of stock" : stock <= 6 ? `Low stock · only ${stock} left across sizes` : "In stock, ready to ship"}
            </p>

            <div className="mt-5">
              <div className="flex items-center justify-between">
                <p className="text-[13px] font-bold">Colour</p>
                <p className="text-[12px] text-muted">{colour}</p>
              </div>
              <div className="mt-2 flex gap-2">
                {product.colours.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setColour(c.name)}
                    title={c.name}
                    aria-label={c.name}
                    className={`h-9 w-9 rounded-full ring-1 ring-line transition ${
                      colour === c.name ? "ring-2 ring-ink ring-offset-2" : ""
                    }`}
                    style={{ background: c.hex }}
                  />
                ))}
              </div>
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between">
                <p className="text-[13px] font-bold">Size</p>
                <span className="cursor-pointer text-[12px] text-body underline underline-offset-2">Size guide</span>
              </div>
              <div className="mt-2 grid grid-cols-5 gap-2">
                {product.sizes.map((s) => {
                  const out = s.stock === 0;
                  return (
                    <button
                      key={s.label}
                      type="button"
                      disabled={out}
                      onClick={() => setSize(s.label)}
                      className={`h-11 rounded-card border text-[13px] font-medium transition ${
                        size === s.label
                          ? "border-ink bg-ink text-white"
                          : out
                          ? "cursor-not-allowed border-line text-muted line-through"
                          : "border-line text-body hover:border-ink"
                      }`}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
              {selected && selected.stock > 0 && selected.stock <= 3 && (
                <p className="mt-2 text-[12px] font-semibold text-deal">
                  Only {selected.stock} left in {selected.label}.
                </p>
              )}
            </div>

            <div className="mt-5 flex items-stretch gap-3">
              <div className="flex items-center rounded-card border border-line">
                <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-3 py-3 text-sm" aria-label="Fewer">
                  −
                </button>
                <span className="w-8 text-center text-[13px] tabular-nums">{qty}</span>
                <button type="button" onClick={() => setQty((q) => Math.min(10, q + 1))} className="px-3 py-3 text-sm" aria-label="More">
                  +
                </button>
              </div>
              <button type="button" onClick={add} className="btn-ink flex-1">
                {added ? "Added to bag ✓" : soldOut ? "Sold out" : "Add to bag"}
              </button>
            </div>
            {error && <p className="mt-2 text-[12px] font-medium text-deal">{error}</p>}
            {added && (
              <Link href="/cart" className="btn-line mt-2 w-full">
                View bag and check out
              </Link>
            )}

            <ul className="mt-5 space-y-2 rounded-card border border-line bg-wash p-4 text-[12px] text-body">
              <li className="flex items-start gap-2">
                <span className="mt-1 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-deal" />
                Free delivery over EGP 2,000. Under that, EGP 60 in Cairo and Giza.
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-deal" />
                Cash on delivery anywhere in Egypt.
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-deal" />
                30-day returns, unworn with the tag on.
              </li>
            </ul>

            <div className="mt-5 border-t border-line">
              {rows.map((row) => (
                <div key={row.id} className="border-b border-line">
                  <button
                    type="button"
                    onClick={() => setOpen(open === row.id ? "" : row.id)}
                    className="flex w-full items-center justify-between py-3.5 text-left"
                  >
                    <span className="text-[13px] font-bold">{row.title}</span>
                    <span className="text-[15px] text-muted">{open === row.id ? "−" : "+"}</span>
                  </button>
                  {open === row.id && <p className="pb-4 text-[13px] leading-relaxed text-body">{row.body}</p>}
                </div>
              ))}
            </div>

            <p className="mt-4 text-[11px] text-muted">
              {product.origin} · {product.composition}
            </p>
          </div>
        </div>
      </div>

      {related?.length > 0 && (
        <section className="shell border-t border-line py-10">
          <div className="mb-4 flex items-end justify-between">
            <h2 className="text-[20px] font-extrabold tracking-[-0.01em]">You may also like</h2>
            <Link href={`/shop?category=${product.category}`} className="text-[13px] font-semibold text-body hover:text-ink hover:underline">
              More {product.category}
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-4">
            {related.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </section>
      )}

      <div className="sticky bottom-0 z-30 border-t border-line bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12px] text-muted">{product.name}</p>
            <p className="text-[16px] font-extrabold tabular-nums">{money(product.price)}</p>
          </div>
          <button type="button" onClick={add} className="btn-ink px-6">
            {added ? "Added ✓" : "Add to bag"}
          </button>
        </div>
        {error && <p className="mt-1 text-[11px] font-medium text-deal">{error}</p>}
      </div>
    </>
  );
}

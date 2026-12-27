import Link from "next/link";
import { money } from "@/lib/api";

export default function ProductCard({ product }) {
  const images = product.images || [];
  const off = product.compareAt
    ? Math.round(((product.compareAt - product.price) / product.compareAt) * 100)
    : 0;
  const stock = (product.sizes || []).reduce((n, s) => n + s.stock, 0);
  const lowStock = stock > 0 && stock <= 6;

  return (
    <article className="group flex h-full flex-col">
      <Link href={`/product/${product.slug}`} className="relative block overflow-hidden rounded-card border border-line bg-wash">
        <div className="aspect-[4/5] w-full">
          {images[0] && (
            <img
              src={images[0]}
              alt={product.name}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              loading="lazy"
            />
          )}
        </div>
        {off > 0 && (
          <span className="absolute left-2 top-2 rounded bg-deal px-1.5 py-0.5 text-[11px] font-bold text-white">
            −{off}%
          </span>
        )}
        {!off && product.isNew && (
          <span className="absolute left-2 top-2 rounded bg-ink px-1.5 py-0.5 text-[11px] font-bold text-white">
            New
          </span>
        )}
        {stock === 0 && (
          <span className="absolute inset-x-0 bottom-0 bg-ink/80 py-1.5 text-center text-[11px] font-semibold uppercase tracking-wide text-white">
            Sold out
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col pt-2.5">
        <Link href={`/product/${product.slug}`} className="line-clamp-2 text-[13px] font-medium leading-snug text-ink hover:text-deal">
          {product.name}
        </Link>

        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="text-[15px] font-extrabold tabular-nums">{money(product.price)}</span>
          {product.compareAt && (
            <span className="text-[12px] text-muted line-through tabular-nums">{money(product.compareAt)}</span>
          )}
        </div>

        <div className="mt-1 flex flex-wrap gap-1">
          {(product.sizes || []).slice(0, 5).map((s) => (
            <span
              key={s.label}
              className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${
                s.stock === 0 ? "border-line text-muted line-through" : "border-line text-body"
              }`}
            >
              {s.label}
            </span>
          ))}
        </div>

        <p className={`mt-1.5 text-[11px] ${lowStock ? "font-semibold text-deal" : "text-muted"}`}>
          {stock === 0 ? "Out of stock" : lowStock ? `Only ${stock} left` : "In stock"}
        </p>
      </div>
    </article>
  );
}

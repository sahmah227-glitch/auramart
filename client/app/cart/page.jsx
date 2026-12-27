"use client";

import Link from "next/link";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { cartActions, selectCart, selectSubtotal } from "@/lib/store";
import { api, money } from "@/lib/api";

const FREE_OVER = 2000;

export default function CartPage() {
  const cart = useSelector(selectCart);
  const subtotal = useSelector(selectSubtotal);
  const dispatch = useDispatch();
  const [code, setCode] = useState("");
  const [promoError, setPromoError] = useState("");
  const [promoBusy, setPromoBusy] = useState(false);

  const discount = cart.promo?.kind === "percent" ? Math.round((subtotal * cart.promo.value) / 100) : 0;
  const freeShipping = cart.promo?.kind === "shipping" || subtotal >= FREE_OVER;
  const shipping = cart.items.length === 0 ? 0 : freeShipping ? 0 : 60;
  const total = Math.max(0, subtotal - discount) + shipping;
  const units = cart.items.reduce((n, i) => n + i.qty, 0);
  const toFree = Math.max(0, FREE_OVER - subtotal);

  async function applyPromo(e) {
    e.preventDefault();
    setPromoBusy(true);
    setPromoError("");
    try {
      const res = await api.post("/api/promo", { code, subtotal });
      dispatch(cartActions.setPromo(res));
      setCode("");
    } catch (err) {
      setPromoError(err.message);
    } finally {
      setPromoBusy(false);
    }
  }

  if (cart.items.length === 0) {
    return (
      <div className="shell flex min-h-[52vh] flex-col items-center justify-center py-16 text-center">
        <p className="text-[13px] font-semibold uppercase tracking-label text-muted">Your bag</p>
        <h1 className="mt-3 text-[24px] font-extrabold">Your bag is empty</h1>
        <p className="mt-2 max-w-sm text-[13px] text-body">
          Start with a coat, or the knits that go under it. Free delivery over EGP 2,000.
        </p>
        <Link href="/shop" className="btn-ink mt-6">Shop all clothing</Link>
      </div>
    );
  }

  return (
    <div className="shell py-6 lg:py-8">
      <nav className="mb-4 flex items-center gap-1.5 text-[12px] text-muted">
        <Link href="/" className="hover:text-ink">Home</Link>
        <span>/</span>
        <span className="text-ink">Bag</span>
      </nav>

      <div className="flex flex-wrap items-end justify-between gap-2 border-b border-line pb-4">
        <h1 className="text-[22px] font-extrabold tracking-[-0.01em]">
          Your bag <span className="text-[15px] font-semibold text-muted">({units} {units === 1 ? "item" : "items"})</span>
        </h1>
        <Link href="/shop" className="text-[13px] font-semibold text-body hover:text-ink hover:underline">
          Continue shopping
        </Link>
      </div>

      <div className="grid gap-6 py-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-10">
        <div>
          {!freeShipping && (
            <div className="mb-4 rounded-card border border-line bg-wash p-3">
              <p className="text-[12px] text-body">
                Add <span className="font-bold text-ink">{money(toFree)}</span> more for free delivery.
              </p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-line">
                <div
                  className="h-full rounded-full bg-good"
                  style={{ width: `${Math.min(100, Math.round((subtotal / FREE_OVER) * 100))}%` }}
                />
              </div>
            </div>
          )}

          <div className="rounded-card border border-line">
            <div className="hidden grid-cols-[1fr_120px_120px_40px] gap-4 border-b border-line px-4 py-2.5 text-[11px] font-semibold uppercase tracking-label text-muted sm:grid">
              <span>Item</span>
              <span className="text-center">Quantity</span>
              <span className="text-right">Total</span>
              <span />
            </div>

            {cart.items.map((item) => (
              <div
                key={`${item.slug}-${item.size}-${item.colour}`}
                className="border-b border-line p-3 last:border-b-0 sm:grid sm:grid-cols-[1fr_120px_120px_40px] sm:items-center sm:gap-4 sm:p-4"
              >
                <div className="flex gap-3">
                  <Link href={`/product/${item.slug}`} className="block w-[88px] shrink-0 overflow-hidden rounded-card border border-line bg-wash">
                    <img src={item.image} alt={item.name} className="aspect-[4/5] w-full object-cover" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link href={`/product/${item.slug}`} className="line-clamp-2 text-[14px] font-semibold leading-snug hover:text-deal">
                      {item.name}
                    </Link>
                    <p className="mt-1 text-[12px] text-muted">
                      {item.colour} · Size {item.size}
                    </p>

                    <div className="mt-2.5 flex items-center justify-between sm:hidden">
                      <div className="flex items-center rounded-card border border-line">
                        <button
                          type="button"
                          onClick={() => dispatch(cartActions.setQty({ ...item, qty: item.qty - 1 }))}
                          className="px-2.5 py-1.5 text-[13px]"
                          aria-label="Fewer"
                        >
                          −
                        </button>
                        <span className="w-7 text-center text-[13px] tabular-nums">{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => dispatch(cartActions.setQty({ ...item, qty: item.qty + 1 }))}
                          className="px-2.5 py-1.5 text-[13px]"
                          aria-label="More"
                        >
                          +
                        </button>
                      </div>
                      <p className="text-[14px] font-bold tabular-nums">{money(item.price * item.qty)}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => dispatch(cartActions.remove(item))}
                      className="mt-2 text-[12px] font-semibold text-body underline underline-offset-2 hover:text-deal sm:hidden"
                    >
                      Remove
                    </button>
                  </div>
                </div>

                <div className="hidden sm:flex sm:justify-center">
                  <div className="flex items-center rounded-card border border-line">
                    <button
                      type="button"
                      onClick={() => dispatch(cartActions.setQty({ ...item, qty: item.qty - 1 }))}
                      className="px-2.5 py-1.5 text-[13px]"
                      aria-label="Fewer"
                    >
                      −
                    </button>
                    <span className="w-7 text-center text-[13px] tabular-nums">{item.qty}</span>
                    <button
                      type="button"
                      onClick={() => dispatch(cartActions.setQty({ ...item, qty: item.qty + 1 }))}
                      className="px-2.5 py-1.5 text-[13px]"
                      aria-label="More"
                    >
                      +
                    </button>
                  </div>
                </div>

                <p className="hidden text-right text-[14px] font-bold tabular-nums sm:block">{money(item.price * item.qty)}</p>

                <button
                  type="button"
                  onClick={() => dispatch(cartActions.remove(item))}
                  className="hidden text-center text-[16px] text-muted hover:text-deal sm:block"
                  aria-label={`Remove ${item.name}`}
                >
                  ×
                </button>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-[12px] text-body">
            <span>Free delivery over EGP 2,000</span>
            <span className="text-line">|</span>
            <span>30-day returns</span>
            <span className="text-line">|</span>
            <span>Cash on delivery</span>
          </div>
        </div>

        <aside className="lg:sticky lg:top-40 lg:self-start">
          <div className="rounded-card border border-line p-4">
            <h2 className="text-[15px] font-extrabold">Order summary</h2>

            <form onSubmit={applyPromo} className="mt-3 flex gap-2">
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Promo code"
                className="field"
              />
              <button
                type="submit"
                disabled={promoBusy || !code}
                className="rounded-card border border-line px-3 text-[12px] font-semibold disabled:opacity-40"
              >
                Apply
              </button>
            </form>
            {promoError && <p className="mt-2 text-[12px] font-medium text-deal">{promoError}</p>}
            {cart.promo && (
              <div className="mt-2 flex items-center justify-between rounded-card bg-good/10 px-2.5 py-2 text-[12px] text-good">
                <span className="font-semibold">{cart.promo.code} applied</span>
                <button type="button" onClick={() => dispatch(cartActions.setPromo(null))} className="underline">
                  Remove
                </button>
              </div>
            )}

            <dl className="mt-4 space-y-2 text-[13px]">
              <div className="flex justify-between">
                <dt className="text-body">Subtotal</dt>
                <dd className="font-semibold tabular-nums">{money(subtotal)}</dd>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-good">
                  <dt>Discount</dt>
                  <dd className="font-semibold tabular-nums">−{money(discount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-body">Delivery</dt>
                <dd className="font-semibold tabular-nums">{shipping === 0 ? "Free" : money(shipping)}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-3 text-[16px] font-extrabold">
                <dt>Total</dt>
                <dd className="tabular-nums">{money(total)}</dd>
              </div>
            </dl>

            <Link href="/checkout" className="btn-ink mt-4 w-full">Checkout</Link>
            <p className="mt-2 text-center text-[11px] text-muted">
              Cash on delivery · Visa and Mastercard at the studio
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { api, money } from "@/lib/api";

const STEPS = [
  { id: "placed", label: "Placed" },
  { id: "packed", label: "Packed" },
  { id: "shipped", label: "On its way" },
  { id: "delivered", label: "Delivered" },
];

export default function OrderClient() {
  const { number } = useParams();
  const params = useSearchParams();
  const email = params.get("email") || "";
  const isNew = params.get("new") === "1";
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/api/orders/${number}${email ? `?email=${encodeURIComponent(email)}` : ""}`)
      .then((d) => setOrder(d.order))
      .catch((e) => setError(e.message));
  }, [number, email]);

  if (error) {
    return (
      <div className="shell py-16 text-center">
        <h1 className="text-[22px] font-extrabold">{error}</h1>
        <Link href="/track" className="btn-line mt-6">Track another order</Link>
      </div>
    );
  }

  if (!order) {
    return <div className="shell py-16 text-[13px] text-muted">Looking up your order…</div>;
  }

  const stepIndex = STEPS.findIndex((s) => s.id === order.status);

  return (
    <div className="shell py-6 lg:py-8">
      <nav className="mb-4 flex items-center gap-1.5 text-[12px] text-muted">
        <Link href="/" className="hover:text-ink">Home</Link>
        <span>/</span>
        <span className="text-ink">{isNew ? "Order placed" : "Order"}</span>
      </nav>

      <div className="rounded-card border border-line p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-label text-good">
              {isNew ? "Thank you, order placed" : "Order"}
            </p>
            <h1 className="mt-1 text-[24px] font-extrabold tracking-[-0.01em]">{order.number}</h1>
            <p className="mt-1 text-[13px] text-body">
              {isNew
                ? `We will call ${order.address.phone} to confirm before it leaves the studio.`
                : `Placed ${new Date(order.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}`}
            </p>
          </div>
          <span className="rounded-full bg-wash px-3 py-1 text-[12px] font-bold">
            {STEPS.find((s) => s.id === order.status)?.label || order.status}
          </span>
        </div>

        {order.status === "cancelled" ? (
          <p className="mt-4 rounded-card bg-deal/10 p-3 text-[13px] font-medium text-deal">
            This order was cancelled.
          </p>
        ) : (
          <ol className="mt-5 grid grid-cols-4 gap-2">
            {STEPS.map((step, i) => {
              const done = i <= stepIndex;
              return (
                <li key={step.id}>
                  <span className={`block h-1 rounded-full ${done ? "bg-ink" : "bg-line"}`} />
                  <span className={`mt-2 block text-[11px] font-semibold uppercase tracking-label ${done ? "text-ink" : "text-muted"}`}>
                    {step.label}
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10">
        <div>
          <h2 className="text-[15px] font-extrabold">Items</h2>
          <ul className="mt-3 overflow-hidden rounded-card border border-line">
            {order.items.map((item) => (
              <li key={`${item.slug}-${item.size}`} className="flex gap-3 border-b border-line p-3 last:border-b-0">
                <img src={item.image} alt="" className="h-[88px] w-[72px] shrink-0 rounded-card border border-line object-cover" />
                <div className="min-w-0 flex-1">
                  <Link href={`/product/${item.slug}`} className="line-clamp-2 text-[14px] font-semibold hover:text-deal">
                    {item.name}
                  </Link>
                  <p className="mt-1 text-[12px] text-muted">{item.colour} · Size {item.size} · ×{item.qty}</p>
                </div>
                <p className="text-[13px] font-bold tabular-nums">{money(item.price * item.qty)}</p>
              </li>
            ))}
          </ul>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="rounded-card border border-line p-4">
              <p className="text-[11px] font-semibold uppercase tracking-label text-muted">Delivery to</p>
              <p className="mt-2 text-[13px] font-semibold">{order.address.name}</p>
              <p className="text-[13px] text-body">{order.address.line1}</p>
              {order.address.line2 && <p className="text-[13px] text-body">{order.address.line2}</p>}
              <p className="text-[13px] text-body">{order.address.city}, {order.address.governorate}</p>
              <p className="mt-1 text-[13px] text-body">{order.address.phone}</p>
            </div>
            <div className="rounded-card border border-line p-4">
              <p className="text-[11px] font-semibold uppercase tracking-label text-muted">Payment and delivery</p>
              <p className="mt-2 text-[13px] font-semibold">
                {order.paymentMethod === "studio" ? "Pay at the studio" : "Cash on delivery"}
              </p>
              <p className="text-[13px] text-body capitalize">{String(order.shippingMethod).replace(/-/g, " ")}</p>
            </div>
          </div>
        </div>

        <aside className="lg:sticky lg:top-40 lg:self-start">
          <div className="rounded-card border border-line p-4">
            <h2 className="text-[15px] font-extrabold">Totals</h2>
            <dl className="mt-3 space-y-2 text-[13px]">
              <div className="flex justify-between"><dt className="text-body">Subtotal</dt><dd className="font-semibold tabular-nums">{money(order.subtotal)}</dd></div>
              {order.discount > 0 && (
                <div className="flex justify-between text-good"><dt>{order.promoCode}</dt><dd className="font-semibold tabular-nums">−{money(order.discount)}</dd></div>
              )}
              <div className="flex justify-between"><dt className="text-body">Delivery</dt><dd className="font-semibold tabular-nums">{order.shipping === 0 ? "Free" : money(order.shipping)}</dd></div>
              <div className="flex justify-between border-t border-line pt-3 text-[16px] font-extrabold"><dt>Total</dt><dd className="tabular-nums">{money(order.total)}</dd></div>
            </dl>
            <p className="mt-4 text-[11px] leading-relaxed text-muted">
              Keep this number: {order.number}. You can look it up any time from Track an order.
            </p>
            <Link href="/shop" className="btn-line mt-3 w-full">Keep shopping</Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

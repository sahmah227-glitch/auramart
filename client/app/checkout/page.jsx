"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { cartActions, selectCart, selectSubtotal } from "@/lib/store";
import { api, money } from "@/lib/api";

const GOVERNORATES = [
  "Cairo", "Giza", "Alexandria", "Qalyubia", "Dakahlia", "Sharqia", "Gharbia", "Monufia",
  "Beheira", "Kafr El Sheikh", "Damietta", "Port Said", "Ismailia", "Suez", "Faiyum",
  "Beni Suef", "Minya", "Asyut", "Sohag", "Qena", "Luxor", "Aswan", "Red Sea", "Matrouh",
  "North Sinai", "South Sinai", "New Valley",
];

function Steps({ active }) {
  const steps = ["Bag", "Details", "Payment"];
  return (
    <ol className="flex items-center gap-2 text-[12px]">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-2">
          <span
            className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold ${
              i <= active ? "bg-ink text-white" : "bg-line text-muted"
            }`}
          >
            {i + 1}
          </span>
          <span className={i <= active ? "font-semibold text-ink" : "text-muted"}>{s}</span>
          {i < steps.length - 1 && <span className="mx-1 h-px w-6 bg-line" />}
        </li>
      ))}
    </ol>
  );
}

export default function CheckoutPage() {
  const cart = useSelector(selectCart);
  const subtotal = useSelector(selectSubtotal);
  const dispatch = useDispatch();
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [methods, setMethods] = useState([]);
  const [method, setMethod] = useState("standard");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    email: "",
    name: "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    governorate: "Cairo",
    postcode: "",
  });

  useEffect(() => {
    api
      .get("/api/auth/me")
      .then((d) => {
        setUser(d.user);
        if (d.user) {
          const addr = d.user.addresses?.find((a) => a.isDefault) || d.user.addresses?.[0];
          setForm((f) => ({
            ...f,
            email: d.user.email || "",
            name: addr?.name || d.user.name || "",
            phone: addr?.phone || d.user.phone || "",
            line1: addr?.line1 || "",
            line2: addr?.line2 || "",
            city: addr?.city || "",
            governorate: addr?.governorate || "Cairo",
            postcode: addr?.postcode || "",
          }));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    api
      .get(`/api/shipping?subtotal=${subtotal}`)
      .then((d) => setMethods(d.methods))
      .catch(() => setMethods([]));
  }, [subtotal]);

  const discount = cart.promo?.kind === "percent" ? Math.round((subtotal * cart.promo.value) / 100) : 0;
  const chosen = methods.find((m) => m.id === method);
  const shipping = cart.promo?.kind === "shipping" ? 0 : chosen?.cost ?? 0;
  const total = Math.max(0, subtotal - discount) + shipping;

  const canSubmit = useMemo(
    () => cart.items.length > 0 && form.email && form.name && form.phone && form.line1 && form.city,
    [cart.items.length, form]
  );

  function set(key) {
    return (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  }

  async function submit(e) {
    e.preventDefault();
    if (!canSubmit || busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await api.post("/api/orders", {
        email: form.email,
        address: {
          name: form.name,
          phone: form.phone,
          line1: form.line1,
          line2: form.line2,
          city: form.city,
          governorate: form.governorate,
          postcode: form.postcode,
        },
        items: cart.items.map((i) => ({ slug: i.slug, size: i.size, colour: i.colour, qty: i.qty })),
        shippingMethod: method,
        paymentMethod: method === "pickup" ? "studio" : "cod",
        promoCode: cart.promo?.code || "",
      });
      dispatch(cartActions.clear());
      router.push(`/order/${res.order.number}?email=${encodeURIComponent(res.order.email)}&new=1`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  if (cart.items.length === 0) {
    return (
      <div className="shell flex min-h-[50vh] flex-col items-center justify-center py-16 text-center">
        <h1 className="text-[24px] font-extrabold">Your bag is empty</h1>
        <p className="mt-2 text-[13px] text-body">Add something before checking out.</p>
        <Link href="/shop" className="btn-ink mt-6">Shop all clothing</Link>
      </div>
    );
  }

  return (
    <div className="shell py-6 lg:py-8">
      <nav className="mb-4 flex items-center gap-1.5 text-[12px] text-muted">
        <Link href="/" className="hover:text-ink">Home</Link>
        <span>/</span>
        <Link href="/cart" className="hover:text-ink">Bag</Link>
        <span>/</span>
        <span className="text-ink">Checkout</span>
      </nav>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <h1 className="text-[22px] font-extrabold tracking-[-0.01em]">Checkout</h1>
        <Steps active={1} />
      </div>

      <form onSubmit={submit} className="grid gap-6 py-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-10">
        <div className="space-y-5">
          <section className="rounded-card border border-line p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-extrabold">1. Contact</h2>
              {user ? (
                <span className="text-[12px] text-muted">{user.email}</span>
              ) : (
                <Link href="/login?next=/checkout" className="text-[12px] font-semibold text-body underline underline-offset-2">
                  Sign in
                </Link>
              )}
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="sm:col-span-2">
                <span className="text-[12px] font-medium text-body">Email for the confirmation</span>
                <input type="email" required value={form.email} onChange={set("email")} className="field mt-1" />
              </label>
              <label>
                <span className="text-[12px] font-medium text-body">Full name</span>
                <input required value={form.name} onChange={set("name")} className="field mt-1" />
              </label>
              <label>
                <span className="text-[12px] font-medium text-body">Mobile</span>
                <input required value={form.phone} onChange={set("phone")} className="field mt-1" placeholder="01xxxxxxxxx" />
              </label>
            </div>
          </section>

          <section className="rounded-card border border-line p-4 sm:p-5">
            <h2 className="text-[15px] font-extrabold">2. Delivery address</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="sm:col-span-2">
                <span className="text-[12px] font-medium text-body">Street and building</span>
                <input required value={form.line1} onChange={set("line1")} className="field mt-1" />
              </label>
              <label className="sm:col-span-2">
                <span className="text-[12px] font-medium text-body">Apartment, floor (optional)</span>
                <input value={form.line2} onChange={set("line2")} className="field mt-1" />
              </label>
              <label>
                <span className="text-[12px] font-medium text-body">City or district</span>
                <input required value={form.city} onChange={set("city")} className="field mt-1" />
              </label>
              <label>
                <span className="text-[12px] font-medium text-body">Governorate</span>
                <select value={form.governorate} onChange={set("governorate")} className="field mt-1">
                  {GOVERNORATES.map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
              </label>
              <label>
                <span className="text-[12px] font-medium text-body">Postcode (optional)</span>
                <input value={form.postcode} onChange={set("postcode")} className="field mt-1" />
              </label>
            </div>
          </section>

          <section className="rounded-card border border-line p-4 sm:p-5">
            <h2 className="text-[15px] font-extrabold">3. Delivery method</h2>
            <div className="mt-3 space-y-2">
              {methods.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMethod(m.id)}
                  className={`flex w-full items-start justify-between gap-4 rounded-card border p-3 text-left transition ${
                    method === m.id ? "border-ink bg-wash" : "border-line hover:border-muted"
                  }`}
                >
                  <span className="flex items-start gap-2.5">
                    <span
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                        method === m.id ? "border-ink" : "border-line"
                      }`}
                    >
                      {method === m.id && <span className="h-2 w-2 rounded-full bg-ink" />}
                    </span>
                    <span>
                      <span className="block text-[13px] font-semibold">{m.label}</span>
                      <span className="mt-0.5 block text-[12px] text-muted">{m.detail}</span>
                    </span>
                  </span>
                  <span className="text-[13px] font-bold tabular-nums">{m.cost === 0 ? "Free" : money(m.cost)}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-card border border-line p-4 sm:p-5">
            <h2 className="text-[15px] font-extrabold">4. Payment</h2>
            <div className="mt-3 rounded-card border border-ink bg-wash p-3">
              <p className="text-[13px] font-semibold">
                {method === "pickup" ? "Pay at the studio when you collect" : "Cash on delivery"}
              </p>
              <p className="mt-1 text-[12px] text-muted">
                {method === "pickup"
                  ? "Bring the order number. Card accepted at the studio."
                  : "Pay the courier in cash when the parcel arrives. Card payments are being added."}
              </p>
            </div>
          </section>
        </div>

        <aside className="lg:sticky lg:top-40 lg:self-start">
          <div className="rounded-card border border-line p-4">
            <h2 className="text-[15px] font-extrabold">Your order</h2>
            <ul className="mt-3 space-y-3">
              {cart.items.map((i) => (
                <li key={`${i.slug}-${i.size}-${i.colour}`} className="flex gap-3">
                  <img src={i.image} alt="" className="h-[64px] w-[52px] shrink-0 rounded-card border border-line object-cover" />
                  <div className="min-w-0 flex-1 text-[12px]">
                    <p className="line-clamp-2 font-semibold leading-snug">{i.name}</p>
                    <p className="text-muted">{i.colour} · {i.size} · ×{i.qty}</p>
                  </div>
                  <p className="text-[12px] font-bold tabular-nums">{money(i.price * i.qty)}</p>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2 border-t border-line pt-3 text-[13px]">
              <div className="flex justify-between"><dt className="text-body">Subtotal</dt><dd className="font-semibold tabular-nums">{money(subtotal)}</dd></div>
              {discount > 0 && (
                <div className="flex justify-between text-good"><dt>{cart.promo.code}</dt><dd className="font-semibold tabular-nums">−{money(discount)}</dd></div>
              )}
              <div className="flex justify-between"><dt className="text-body">Delivery</dt><dd className="font-semibold tabular-nums">{shipping === 0 ? "Free" : money(shipping)}</dd></div>
              <div className="flex justify-between border-t border-line pt-3 text-[16px] font-extrabold"><dt>Total</dt><dd className="tabular-nums">{money(total)}</dd></div>
            </dl>

            {error && <p className="mt-3 rounded-card bg-deal/10 p-2.5 text-[12px] font-medium text-deal">{error}</p>}

            <button type="submit" disabled={!canSubmit || busy} className="btn-ink mt-4 w-full">
              {busy ? "Placing order…" : "Place order"}
            </button>
            <p className="mt-2 text-[11px] leading-relaxed text-muted">
              You get an order number on the next screen. We confirm every order by phone before it
              leaves the studio.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { api, money } from "@/lib/api";

const STATUS = {
  placed: "Placed",
  packed: "Packed",
  shipped: "On its way",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

function StatusPill({ status }) {
  const tone =
    status === "cancelled"
      ? "bg-deal/10 text-deal"
      : status === "delivered"
      ? "bg-good/10 text-good"
      : "bg-wash text-body";
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-bold ${tone}`}>
      {STATUS[status] || status}
    </span>
  );
}

export default function AccountClient() {
  const router = useRouter();
  const params = useSearchParams();
  const tab = params.get("tab") || "orders";

  const [user, setUser] = useState(undefined);
  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [saved, setSaved] = useState("");
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", phone: "" });
  const [pw, setPw] = useState({ current: "", next: "" });
  const [addr, setAddr] = useState({ label: "Home", name: "", phone: "", line1: "", line2: "", city: "", governorate: "Cairo", postcode: "" });

  useEffect(() => {
    api
      .get("/api/auth/me")
      .then((d) => {
        if (!d.user) {
          router.replace("/login?next=/account");
          return;
        }
        setUser(d.user);
        setForm({ name: d.user.name, phone: d.user.phone || "" });
        setAddresses(d.user.addresses || []);
        return api.get("/api/orders").then((o) => setOrders(o.orders));
      })
      .catch(() => router.replace("/login?next=/account"));
  }, [router]);

  async function signOut() {
    await api.post("/api/auth/logout");
    router.push("/");
    router.refresh();
  }

  async function saveDetails(e) {
    e.preventDefault();
    setSaved("");
    setError("");
    try {
      const d = await api.patch("/api/auth/me", form);
      setUser(d.user);
      setSaved("Details saved.");
    } catch (err) {
      setError(err.message);
    }
  }

  async function changePassword(e) {
    e.preventDefault();
    setSaved("");
    setError("");
    try {
      await api.post("/api/auth/password", pw);
      setPw({ current: "", next: "" });
      setSaved("Password changed.");
    } catch (err) {
      setError(err.message);
    }
  }

  async function addAddress(e) {
    e.preventDefault();
    setError("");
    try {
      const d = await api.post("/api/account/addresses", addr);
      setAddresses(d.addresses);
      setAddr({ label: "Home", name: "", phone: "", line1: "", line2: "", city: "", governorate: "Cairo", postcode: "" });
    } catch (err) {
      setError(err.message);
    }
  }

  async function removeAddress(id) {
    const d = await api.del(`/api/account/addresses/${id}`);
    setAddresses(d.addresses);
  }

  async function makeDefault(id) {
    const d = await api.patch(`/api/account/addresses/${id}`, { isDefault: true });
    setAddresses(d.addresses);
  }

  if (!user) return <div className="shell py-16 text-[13px] text-muted">Loading your account…</div>;

  const TABS = [
    ["orders", "Orders"],
    ["addresses", "Addresses"],
    ["details", "Details"],
  ];

  return (
    <div className="shell py-6 lg:py-8">
      <nav className="mb-4 flex items-center gap-1.5 text-[12px] text-muted">
        <Link href="/" className="hover:text-ink">Home</Link>
        <span>/</span>
        <span className="text-ink">My account</span>
      </nav>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div>
          <h1 className="text-[22px] font-extrabold tracking-[-0.01em]">Hello, {user.name.split(" ")[0]}</h1>
          <p className="mt-0.5 text-[12px] text-muted">{user.email}</p>
        </div>
        <button type="button" onClick={signOut} className="rounded-card border border-line px-3 py-1.5 text-[12px] font-semibold hover:border-ink">
          Sign out
        </button>
      </div>

      <div className="grid gap-6 py-6 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-10">
        <nav className="flex gap-2 overflow-x-auto lg:flex-col lg:gap-1">
          {TABS.map(([id, label]) => (
            <Link
              key={id}
              href={`/account?tab=${id}`}
              className={`shrink-0 rounded-card px-3 py-2 text-[13px] font-semibold ${
                tab === id ? "bg-ink text-white" : "text-body hover:bg-wash"
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div>
          {tab === "orders" && (
            <div>
              <h2 className="text-[15px] font-extrabold">Order history</h2>
              {orders.length === 0 ? (
                <div className="mt-3 rounded-card border border-line p-8 text-center">
                  <p className="text-[15px] font-bold">No orders yet</p>
                  <p className="mt-1 text-[13px] text-muted">Your orders will show up here after checkout.</p>
                  <Link href="/shop" className="btn-ink mt-5">Shop all clothing</Link>
                </div>
              ) : (
                <div className="mt-3 overflow-hidden rounded-card border border-line">
                  <div className="hidden grid-cols-[1fr_1fr_100px_120px_110px] gap-3 border-b border-line bg-wash px-4 py-2.5 text-[11px] font-semibold uppercase tracking-label text-muted sm:grid">
                    <span>Order</span>
                    <span>Date</span>
                    <span>Items</span>
                    <span>Status</span>
                    <span className="text-right">Total</span>
                  </div>
                  {orders.map((o) => {
                    const units = o.items.reduce((n, i) => n + i.qty, 0);
                    return (
                      <Link
                        key={o._id}
                        href={`/account/orders/${o.number}`}
                        className="grid gap-1 border-b border-line px-4 py-3 text-[13px] last:border-b-0 hover:bg-wash sm:grid-cols-[1fr_1fr_100px_120px_110px] sm:items-center sm:gap-3"
                      >
                        <span className="font-semibold">{o.number}</span>
                        <span className="text-muted">
                          {new Date(o.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                        </span>
                        <span className="text-muted">{units} {units === 1 ? "item" : "items"}</span>
                        <span><StatusPill status={o.status} /></span>
                        <span className="font-bold tabular-nums sm:text-right">{money(o.total)}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === "addresses" && (
            <div>
              <h2 className="text-[15px] font-extrabold">Saved addresses</h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {addresses.map((a) => (
                  <div key={a._id} className="rounded-card border border-line p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-[13px] font-bold">
                        {a.label}
                        {a.isDefault && (
                          <span className="ml-2 rounded bg-good/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-label text-good">
                            Default
                          </span>
                        )}
                      </p>
                      <button type="button" onClick={() => removeAddress(a._id)} className="text-[12px] text-muted hover:text-deal">
                        Remove
                      </button>
                    </div>
                    <p className="mt-2 text-[13px]">{a.name} · {a.phone}</p>
                    <p className="text-[12px] text-muted">
                      {a.line1}
                      {a.line2 ? `, ${a.line2}` : ""}
                    </p>
                    <p className="text-[12px] text-muted">
                      {a.city}, {a.governorate} {a.postcode}
                    </p>
                    {!a.isDefault && (
                      <button
                        type="button"
                        onClick={() => makeDefault(a._id)}
                        className="mt-3 text-[12px] font-semibold underline underline-offset-2 hover:text-ink"
                      >
                        Make default
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <form onSubmit={addAddress} className="mt-5 grid gap-3 rounded-card border border-line p-4 sm:grid-cols-2">
                <p className="text-[15px] font-extrabold sm:col-span-2">Add an address</p>
                <label><span className="text-[12px] font-medium text-body">Label</span>
                  <input className="field mt-1" value={addr.label} onChange={(e) => setAddr({ ...addr, label: e.target.value })} /></label>
                <label><span className="text-[12px] font-medium text-body">Full name</span>
                  <input required className="field mt-1" value={addr.name} onChange={(e) => setAddr({ ...addr, name: e.target.value })} /></label>
                <label><span className="text-[12px] font-medium text-body">Mobile</span>
                  <input required className="field mt-1" value={addr.phone} onChange={(e) => setAddr({ ...addr, phone: e.target.value })} /></label>
                <label><span className="text-[12px] font-medium text-body">Street and building</span>
                  <input required className="field mt-1" value={addr.line1} onChange={(e) => setAddr({ ...addr, line1: e.target.value })} /></label>
                <label><span className="text-[12px] font-medium text-body">Apartment (optional)</span>
                  <input className="field mt-1" value={addr.line2} onChange={(e) => setAddr({ ...addr, line2: e.target.value })} /></label>
                <label><span className="text-[12px] font-medium text-body">City</span>
                  <input required className="field mt-1" value={addr.city} onChange={(e) => setAddr({ ...addr, city: e.target.value })} /></label>
                <label><span className="text-[12px] font-medium text-body">Governorate</span>
                  <input required className="field mt-1" value={addr.governorate} onChange={(e) => setAddr({ ...addr, governorate: e.target.value })} /></label>
                <label><span className="text-[12px] font-medium text-body">Postcode</span>
                  <input className="field mt-1" value={addr.postcode} onChange={(e) => setAddr({ ...addr, postcode: e.target.value })} /></label>
                <div className="sm:col-span-2">
                  <button type="submit" className="btn-ink">Save address</button>
                </div>
              </form>
            </div>
          )}

          {tab === "details" && (
            <div className="grid gap-5 lg:grid-cols-2">
              <form onSubmit={saveDetails} className="space-y-3 rounded-card border border-line p-4">
                <h2 className="text-[15px] font-extrabold">Your details</h2>
                <label className="block"><span className="text-[12px] font-medium text-body">Name</span>
                  <input className="field mt-1" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
                <label className="block"><span className="text-[12px] font-medium text-body">Mobile</span>
                  <input className="field mt-1" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
                <label className="block"><span className="text-[12px] font-medium text-body">Email</span>
                  <input className="field mt-1 bg-wash" value={user.email} disabled /></label>
                <button type="submit" className="btn-ink">Save details</button>
              </form>

              <form onSubmit={changePassword} className="space-y-3 rounded-card border border-line p-4">
                <h2 className="text-[15px] font-extrabold">Password</h2>
                <label className="block"><span className="text-[12px] font-medium text-body">Current password</span>
                  <input type="password" required className="field mt-1" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} /></label>
                <label className="block"><span className="text-[12px] font-medium text-body">New password</span>
                  <input type="password" required minLength={8} className="field mt-1" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} /></label>
                <button type="submit" className="btn-line">Change password</button>
              </form>

              {saved && <p className="text-[12px] font-medium text-good">{saved}</p>}
              {error && <p className="text-[12px] font-medium text-deal">{error}</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

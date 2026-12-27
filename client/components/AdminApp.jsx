"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, money } from "@/lib/api";

const BLANK = {
  name: "", category: "outerwear", price: "", compareAt: "", summary: "", description: "",
  composition: "", care: "", fit: "", images: [], colours: [{ name: "", hex: "#14120f" }],
  sizes: [{ label: "S", stock: 0 }, { label: "M", stock: 0 }, { label: "L", stock: 0 }],
  featured: false, isNew: true, active: true,
};

const STATUS_TONE = {
  placed: "bg-wash text-body",
  packed: "bg-wash text-body",
  shipped: "bg-ink text-white",
  delivered: "bg-good/10 text-good",
  cancelled: "bg-deal/10 text-deal",
};

export default function AdminApp() {
  const [user, setUser] = useState(undefined);
  const [tab, setTab] = useState("overview");
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(BLANK);
  const [login, setLogin] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get("/api/auth/me").then((d) => setUser(d.user)).catch(() => setUser(null));
  }, []);

  useEffect(() => {
    if (!user || user.role !== "admin") return;
    if (tab === "overview") api.get("/api/admin/stats").then(setStats).catch(() => {});
    if (tab === "products") api.get("/api/admin/products").then((d) => setProducts(d.items)).catch(() => {});
    if (tab === "orders") api.get("/api/admin/orders").then((d) => setOrders(d.orders)).catch(() => {});
  }, [tab, user]);

  async function signIn(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const d = await api.post("/api/auth/login", login);
      if (d.user.role !== "admin") throw new Error("That account is not an admin.");
      setUser(d.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function upload(file) {
    const body = new FormData();
    body.append("file", file);
    const res = await fetch("/api/admin/media", { method: "POST", body, credentials: "include" });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Upload failed.");
    setForm((f) => ({ ...f, images: [...f.images, data.url] }));
  }

  async function save(e) {
    e.preventDefault();
    setError("");
    const payload = {
      ...form,
      price: Number(form.price),
      compareAt: form.compareAt ? Number(form.compareAt) : null,
    };
    try {
      if (editing) await api.patch(`/api/admin/products/${editing}`, payload);
      else await api.post("/api/admin/products", payload);
      setEditing(null);
      setForm(BLANK);
      const d = await api.get("/api/admin/products");
      setProducts(d.items);
    } catch (err) {
      setError(err.message);
    }
  }

  function edit(product) {
    setEditing(product._id);
    setForm({ ...BLANK, ...product, price: product.price, compareAt: product.compareAt || "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function remove(id) {
    await api.del(`/api/admin/products/${id}`);
    const d = await api.get("/api/admin/products");
    setProducts(d.items);
  }

  async function signOut() {
    await api.post("/api/auth/logout");
    setUser(null);
    window.location.href = "/";
  }

  async function setStatus(id, status) {
    const d = await api.patch(`/api/admin/orders/${id}`, { status });
    setOrders((list) => list.map((o) => (o._id === id ? d.order : o)));
  }

  if (user === undefined) return <div className="shell py-16 text-[13px] text-muted">Loading…</div>;

  if (!user || user.role !== "admin") {
    return (
      <div className="shell max-w-sm py-16">
        <h1 className="text-[22px] font-extrabold">Admin sign in</h1>
        <p className="mt-1 text-[12px] text-muted">Staff only. Orders, products and stock.</p>
        <form onSubmit={signIn} className="mt-5 space-y-4 rounded-card border border-line p-5">
          <label className="block"><span className="text-[12px] font-medium text-body">Email</span>
            <input type="email" required className="field mt-1" value={login.email}
              onChange={(e) => setLogin({ ...login, email: e.target.value })} /></label>
          <label className="block"><span className="text-[12px] font-medium text-body">Password</span>
            <input type="password" required className="field mt-1" value={login.password}
              onChange={(e) => setLogin({ ...login, password: e.target.value })} /></label>
          {error && <p className="rounded-card bg-deal/10 p-2.5 text-[12px] font-medium text-deal">{error}</p>}
          <button type="submit" disabled={busy} className="btn-ink w-full">{busy ? "Signing in…" : "Sign in"}</button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="border-b border-line bg-white">
        <div className="shell flex items-center justify-between gap-3 py-3">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-[18px] font-extrabold tracking-[-0.03em]">
              Aura<span className="text-deal">Mart</span>
            </Link>
            <span className="rounded bg-wash px-2 py-0.5 text-[10px] font-bold uppercase tracking-label text-muted">
              Admin
            </span>
          </div>
          <div className="flex items-center gap-3 text-[12px]">
            <span className="hidden text-muted sm:inline">{user.email}</span>
            <Link href="/" className="rounded-card border border-line px-3 py-1.5 font-semibold hover:border-ink">
              View store
            </Link>
            <button type="button" onClick={signOut} className="font-semibold text-body hover:text-ink">
              Sign out
            </button>
          </div>
        </div>
      </div>

      <div className="shell py-5">
        <h1 className="text-[20px] font-extrabold tracking-[-0.01em]">Store overview</h1>

      <div className="grid gap-6 py-5 lg:grid-cols-[180px_minmax(0,1fr)] lg:gap-8">
        <nav className="flex gap-2 overflow-x-auto lg:flex-col lg:gap-1">
          {["overview", "products", "orders"].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`shrink-0 rounded-card px-3 py-2 text-left text-[13px] font-semibold capitalize ${
                tab === t ? "bg-ink text-white" : "text-body hover:bg-wash"
              }`}
            >
              {t}
            </button>
          ))}
        </nav>

        <div>
          {tab === "overview" && stats && (
            <div>
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {[
                  ["Revenue", money(stats.revenue)],
                  ["Orders", stats.orderCount],
                  ["Units sold", stats.units],
                  ["Average order", money(stats.averageOrder)],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-card border border-line p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-label text-muted">{k}</p>
                    <p className="mt-1 text-[20px] font-extrabold tabular-nums">{v}</p>
                  </div>
                ))}
              </div>

              <div className="mt-5 grid gap-4 lg:grid-cols-2">
                <div className="rounded-card border border-line">
                  <p className="border-b border-line px-4 py-2.5 text-[12px] font-bold uppercase tracking-label text-muted">
                    Recent orders
                  </p>
                  <ul>
                    {stats.recent.map((o) => (
                      <li key={o._id} className="flex items-center justify-between gap-2 border-b border-line px-4 py-2.5 text-[13px] last:border-b-0">
                        <span className="font-semibold">{o.number}</span>
                        <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${STATUS_TONE[o.status] || "bg-wash text-body"}`}>
                          {o.status}
                        </span>
                        <span className="font-semibold tabular-nums">{money(o.total)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-card border border-line">
                  <p className="border-b border-line px-4 py-2.5 text-[12px] font-bold uppercase tracking-label text-muted">
                    Low stock
                  </p>
                  <ul>
                    {stats.lowStock.map((s, i) => (
                      <li key={i} className="flex items-center justify-between gap-2 border-b border-line px-4 py-2.5 text-[13px] last:border-b-0">
                        <span className="min-w-0 flex-1 truncate">{s.name}</span>
                        <span className="text-muted">Size {s.size}</span>
                        <span className={`font-semibold tabular-nums ${s.stock === 0 ? "text-deal" : ""}`}>{s.stock} left</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {tab === "products" && (
            <div>
              <form onSubmit={save} className="rounded-card border border-line p-4">
                <div className="flex items-center justify-between">
                  <p className="text-[15px] font-extrabold">{editing ? "Edit piece" : "New piece"}</p>
                  {editing && (
                    <button type="button" onClick={() => { setEditing(null); setForm(BLANK); }} className="text-[12px] font-semibold text-deal">
                      Cancel edit
                    </button>
                  )}
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <label><span className="text-[12px] font-medium text-body">Name</span>
                    <input required className="field mt-1" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
                  <label><span className="text-[12px] font-medium text-body">Category</span>
                    <select className="field mt-1" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                      {["outerwear", "knitwear", "shirts", "denim"].map((c) => <option key={c}>{c}</option>)}
                    </select></label>
                  <label><span className="text-[12px] font-medium text-body">Price (EGP)</span>
                    <input required type="number" className="field mt-1" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></label>
                  <label><span className="text-[12px] font-medium text-body">Compare at (EGP)</span>
                    <input type="number" className="field mt-1" value={form.compareAt} onChange={(e) => setForm({ ...form, compareAt: e.target.value })} /></label>
                  <label className="sm:col-span-2 lg:col-span-2"><span className="text-[12px] font-medium text-body">Summary</span>
                    <input className="field mt-1" value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} /></label>
                  <label className="sm:col-span-2 lg:col-span-3"><span className="text-[12px] font-medium text-body">Description</span>
                    <textarea rows={3} className="field mt-1" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
                  <label><span className="text-[12px] font-medium text-body">Composition</span>
                    <input className="field mt-1" value={form.composition} onChange={(e) => setForm({ ...form, composition: e.target.value })} /></label>
                  <label><span className="text-[12px] font-medium text-body">Care</span>
                    <input className="field mt-1" value={form.care} onChange={(e) => setForm({ ...form, care: e.target.value })} /></label>
                  <label><span className="text-[12px] font-medium text-body">Fit</span>
                    <input className="field mt-1" value={form.fit} onChange={(e) => setForm({ ...form, fit: e.target.value })} /></label>
                </div>

                <div className="mt-5 grid gap-5 lg:grid-cols-2">
                  <div>
                    <p className="text-[12px] font-bold uppercase tracking-label text-muted">Sizes and stock</p>
                    <div className="mt-2 space-y-2">
                      {form.sizes.map((s, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <input className="field w-20" value={s.label}
                            onChange={(e) => { const sizes = [...form.sizes]; sizes[i] = { ...s, label: e.target.value }; setForm({ ...form, sizes }); }} />
                          <input type="number" className="field w-24" value={s.stock}
                            onChange={(e) => { const sizes = [...form.sizes]; sizes[i] = { ...s, stock: Number(e.target.value) }; setForm({ ...form, sizes }); }} />
                          <button type="button" className="text-[12px] font-semibold text-deal"
                            onClick={() => setForm({ ...form, sizes: form.sizes.filter((_, j) => j !== i) })}>Remove</button>
                        </div>
                      ))}
                      <button type="button" className="text-[12px] font-semibold text-body underline underline-offset-2"
                        onClick={() => setForm({ ...form, sizes: [...form.sizes, { label: "", stock: 0 }] })}>+ Add size</button>
                    </div>
                  </div>

                  <div>
                    <p className="text-[12px] font-bold uppercase tracking-label text-muted">Colours</p>
                    <div className="mt-2 space-y-2">
                      {form.colours.map((c, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <input className="field w-32" value={c.name} placeholder="Name"
                            onChange={(e) => { const colours = [...form.colours]; colours[i] = { ...c, name: e.target.value }; setForm({ ...form, colours }); }} />
                          <input type="color" className="h-9 w-12 rounded border border-line bg-transparent" value={c.hex}
                            onChange={(e) => { const colours = [...form.colours]; colours[i] = { ...c, hex: e.target.value }; setForm({ ...form, colours }); }} />
                          <button type="button" className="text-[12px] font-semibold text-deal"
                            onClick={() => setForm({ ...form, colours: form.colours.filter((_, j) => j !== i) })}>Remove</button>
                        </div>
                      ))}
                      <button type="button" className="text-[12px] font-semibold text-body underline underline-offset-2"
                        onClick={() => setForm({ ...form, colours: [...form.colours, { name: "", hex: "#14120f" }] })}>+ Add colour</button>
                    </div>
                  </div>
                </div>

                <div className="mt-5">
                  <p className="text-[12px] font-bold uppercase tracking-label text-muted">Images</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {form.images.map((src) => (
                      <div key={src} className="relative">
                        <img src={src} alt="" className="h-24 w-20 rounded-card border border-line object-cover" />
                        <button type="button" onClick={() => setForm({ ...form, images: form.images.filter((i) => i !== src) })}
                          className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-ink text-[12px] text-white">×</button>
                      </div>
                    ))}
                    <label className="flex h-24 w-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-card border border-dashed border-muted text-center text-[10px] font-semibold uppercase tracking-label text-muted hover:border-ink hover:text-ink">
                      <span className="text-[16px] leading-none">+</span>
                      Upload
                      <input type="file" accept="image/*" className="hidden"
                        onChange={(e) => e.target.files[0] && upload(e.target.files[0]).catch((err) => setError(err.message))} />
                    </label>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-5">
                  {[["featured", "Featured"], ["isNew", "New in"], ["active", "Published"]].map(([key, label]) => (
                    <label key={key} className="flex items-center gap-2 text-[12px] font-medium">
                      <input type="checkbox" checked={Boolean(form[key])} onChange={(e) => setForm({ ...form, [key]: e.target.checked })} />
                      {label}
                    </label>
                  ))}
                  <button type="submit" className="btn-ink ml-auto">{editing ? "Save changes" : "Create piece"}</button>
                </div>
                {error && <p className="mt-3 rounded-card bg-deal/10 p-2.5 text-[12px] font-medium text-deal">{error}</p>}
              </form>

              <div className="mt-5 overflow-hidden rounded-card border border-line">
                <p className="border-b border-line bg-wash px-4 py-2.5 text-[12px] font-bold uppercase tracking-label text-muted">
                  All pieces ({products.length})
                </p>
                <ul>
                  {products.map((p) => (
                    <li key={p._id} className="flex items-center gap-3 border-b border-line px-3 py-2.5 last:border-b-0">
                      <img src={p.images[0]} alt="" className="h-14 w-12 shrink-0 rounded border border-line object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-semibold">{p.name}</p>
                        <p className="text-[11px] text-muted">{p.category} · {p.sizes.reduce((n, s) => n + s.stock, 0)} in stock</p>
                      </div>
                      <span className="text-[13px] font-bold tabular-nums">{money(p.price)}</span>
                      <button type="button" onClick={() => edit(p)} className="rounded-card border border-line px-2.5 py-1 text-[12px] font-semibold hover:border-ink">Edit</button>
                      <button type="button" onClick={() => remove(p._id)} className="text-[12px] font-semibold text-deal">Delete</button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {tab === "orders" && (
            <div className="overflow-hidden rounded-card border border-line">
              <p className="border-b border-line bg-wash px-4 py-2.5 text-[12px] font-bold uppercase tracking-label text-muted">
                Orders ({orders.length})
              </p>
              <div className="hidden grid-cols-[130px_1fr_100px_130px] gap-3 border-b border-line px-4 py-2 text-[11px] font-semibold uppercase tracking-label text-muted sm:grid">
                <span>Order</span>
                <span>Customer</span>
                <span className="text-right">Total</span>
                <span>Status</span>
              </div>
              <ul>
                {orders.map((o) => (
                  <li key={o._id} className="grid gap-1 border-b border-line px-4 py-3 last:border-b-0 sm:grid-cols-[130px_1fr_100px_130px] sm:items-center sm:gap-3">
                    <div>
                      <p className="text-[13px] font-semibold">{o.number}</p>
                      <p className="text-[11px] text-muted">{new Date(o.createdAt).toLocaleDateString("en-GB")}</p>
                    </div>
                    <p className="text-[12px] text-body">
                      {o.address?.name} · {o.address?.city} · {o.items.reduce((n, i) => n + i.qty, 0)} items
                    </p>
                    <p className="text-[13px] font-bold tabular-nums sm:text-right">{money(o.total)}</p>
                    <select value={o.status} onChange={(e) => setStatus(o._id, e.target.value)}
                      className="rounded-card border border-line bg-white px-2 py-1.5 text-[12px] font-semibold focus:border-ink focus:outline-none">
                      {["placed", "packed", "shipped", "delivered", "cancelled"].map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { api } from "@/lib/api";

function Shell({ title, kicker, children }) {
  return (
    <div className="shell grid gap-8 py-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-16 lg:py-12">
      <div className="lg:pt-6">
        <p className="text-[12px] font-semibold uppercase tracking-label text-muted">{kicker}</p>
        <h1 className="mt-2 text-[26px] font-extrabold tracking-[-0.01em]">{title}</h1>
        <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-body">
          An account keeps your orders, addresses and returns in one place. It takes a minute and we
          do not send anything you did not ask for.
        </p>
        <ul className="mt-6 max-w-sm space-y-2 text-[12px] text-body">
          <li className="flex items-start gap-2">
            <span className="mt-1 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-deal" />
            Track every order from dispatch to delivery.
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-deal" />
            Save addresses so checkout is two fields.
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-deal" />
            30-day returns on anything unworn.
          </li>
        </ul>
      </div>
      <div>
        <div className="rounded-card border border-line p-5 sm:p-6">{children}</div>
      </div>
    </div>
  );
}

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/account";
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api.post("/api/auth/login", form);
      router.push(next);
      router.refresh();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <Shell kicker="Account" title="Sign in">
      <form onSubmit={submit} className="space-y-4">
        <label className="block">
          <span className="text-[12px] font-medium text-body">Email</span>
          <input type="email" required className="field mt-1" value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </label>
        <label className="block">
          <span className="text-[12px] font-medium text-body">Password</span>
          <input type="password" required className="field mt-1" value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </label>
        {error && <p className="rounded-card bg-deal/10 p-2.5 text-[12px] font-medium text-deal">{error}</p>}
        <button type="submit" disabled={busy} className="btn-ink w-full">
          {busy ? "Signing in…" : "Sign in"}
        </button>
        <div className="flex justify-between text-[12px]">
          <Link href="/forgot" className="font-semibold text-body underline underline-offset-2 hover:text-ink">
            Forgot your password?
          </Link>
          <Link href="/register" className="font-semibold text-body underline underline-offset-2 hover:text-ink">
            Create an account
          </Link>
        </div>
      </form>
    </Shell>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api.post("/api/auth/register", form);
      router.push("/account");
      router.refresh();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <Shell kicker="Account" title="Create an account">
      <form onSubmit={submit} className="space-y-4">
        <label className="block">
          <span className="text-[12px] font-medium text-body">Full name</span>
          <input required className="field mt-1" value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </label>
        <label className="block">
          <span className="text-[12px] font-medium text-body">Email</span>
          <input type="email" required className="field mt-1" value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </label>
        <label className="block">
          <span className="text-[12px] font-medium text-body">Password</span>
          <input type="password" required minLength={8} className="field mt-1" value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <span className="mt-1 block text-[11px] text-muted">At least eight characters.</span>
        </label>
        {error && <p className="rounded-card bg-deal/10 p-2.5 text-[12px] font-medium text-deal">{error}</p>}
        <button type="submit" disabled={busy} className="btn-ink w-full">
          {busy ? "Creating…" : "Create account"}
        </button>
        <p className="text-[12px] text-body">
          Already have one?{" "}
          <Link href="/login" className="font-semibold underline underline-offset-2 hover:text-ink">Sign in</Link>
        </p>
      </form>
    </Shell>
  );
}

export function ForgotForm() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await api.post("/api/auth/forgot", { email });
      setSent(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell kicker="Account" title="Reset your password">
      {sent ? (
        <div className="space-y-4">
          <p className="text-[13px] leading-relaxed">
            If an account exists for {email}, a reset link is on its way. It expires in an hour.
          </p>
          {sent.resetUrl && (
            <div className="rounded-card border border-line bg-wash p-3">
              <p className="text-[11px] font-semibold uppercase tracking-label text-muted">Demo store</p>
              <p className="mt-1 text-[12px] leading-relaxed text-body">
                Email delivery is switched off on this demo, so the link is here instead:
              </p>
              <a href={sent.resetUrl} className="mt-1 block break-all text-[12px] font-medium underline underline-offset-2">
                {sent.resetUrl}
              </a>
            </div>
          )}
          <Link href="/login" className="text-[12px] font-semibold text-body underline underline-offset-2 hover:text-ink">
            Back to sign in
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <label className="block">
            <span className="text-[12px] font-medium text-body">Email</span>
            <input type="email" required className="field mt-1" value={email}
              onChange={(e) => setEmail(e.target.value)} />
          </label>
          {error && <p className="text-[12px] font-medium text-deal">{error}</p>}
          <button type="submit" disabled={busy} className="btn-ink w-full">
            {busy ? "Sending…" : "Send reset link"}
          </button>
        </form>
      )}
    </Shell>
  );
}

export function ResetForm() {
  const params = useSearchParams();
  const router = useRouter();
  const token = params.get("token") || "";
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api.post("/api/auth/reset", { token, password });
      router.push("/account");
      router.refresh();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <Shell kicker="Account" title="Choose a new password">
      <form onSubmit={submit} className="space-y-4">
        <label className="block">
          <span className="text-[12px] font-medium text-body">New password</span>
          <input type="password" required minLength={8} className="field mt-1" value={password}
            onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <p className="rounded-card bg-deal/10 p-2.5 text-[12px] font-medium text-deal">{error}</p>}
        <button type="submit" disabled={busy || !token} className="btn-ink w-full">
          {busy ? "Saving…" : "Save password"}
        </button>
        {!token && <p className="text-[12px] font-medium text-deal">This link is missing its token. Request a new one.</p>}
      </form>
    </Shell>
  );
}

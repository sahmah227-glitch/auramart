"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function TrackClient() {
  const router = useRouter();
  const [form, setForm] = useState({ number: "", email: "" });

  function submit(e) {
    e.preventDefault();
    router.push(`/order/${form.number.trim().toUpperCase()}?email=${encodeURIComponent(form.email.trim())}`);
  }

  return (
    <div className="shell py-8 lg:py-12">
      <nav className="mb-4 flex items-center gap-1.5 text-[12px] text-muted">
        <span className="hover:text-ink">Home</span>
        <span>/</span>
        <span className="text-ink">Track an order</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-16">
        <div>
          <h1 className="text-[26px] font-extrabold tracking-[-0.01em]">Track your order</h1>
          <p className="mt-2 max-w-md text-[13px] leading-relaxed text-body">
            Enter the order number from your confirmation and the email you ordered with. Numbers
            look like AM-2612-1042.
          </p>
          <ul className="mt-6 max-w-md space-y-2 text-[12px] text-body">
            <li className="flex items-start gap-2">
              <span className="mt-1 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-deal" />
              Cairo and Giza arrive in 2-3 working days.
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-deal" />
              Other governorates take 3-5 working days.
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-deal" />
              We call before dispatch to confirm the address.
            </li>
          </ul>
        </div>

        <form onSubmit={submit} className="space-y-4 rounded-card border border-line p-5">
          <label className="block">
            <span className="text-[12px] font-medium text-body">Order number</span>
            <input required className="field mt-1 uppercase" value={form.number}
              onChange={(e) => setForm({ ...form, number: e.target.value })} placeholder="AM-2612-1042" />
          </label>
          <label className="block">
            <span className="text-[12px] font-medium text-body">Email</span>
            <input type="email" required className="field mt-1" value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </label>
          <button type="submit" className="btn-ink w-full">Find my order</button>
        </form>
      </div>
    </div>
  );
}

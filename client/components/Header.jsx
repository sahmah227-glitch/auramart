"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { selectCount } from "@/lib/store";
import { api } from "@/lib/api";

const CATEGORIES = [
  { href: "/shop?new=true", label: "New in" },
  { href: "/shop?sort=best", label: "Best sellers" },
  { href: "/shop?sale=true", label: "Sale" },
  { href: "/shop?category=outerwear", label: "Coats & jackets" },
  { href: "/shop?category=knitwear", label: "Knitwear" },
  { href: "/shop?category=shirts", label: "Shirts & tees" },
  { href: "/shop?category=denim", label: "Jeans" },
  { href: "/shop?max=1500", label: "Under EGP 1,500" },
];

export default function Header() {
  const count = useSelector(selectCount);
  const pathname = usePathname();
  const router = useRouter();
  const [term, setTerm] = useState("");
  const [user, setUser] = useState(null);
  const [menu, setMenu] = useState(false);
  const isAdmin = pathname.startsWith("/admin");

  useEffect(() => {
    setMenu(false);
    api.get("/api/auth/me").then((d) => setUser(d.user)).catch(() => setUser(null));
  }, [pathname]);

  if (isAdmin) return null;

  function search(e) {
    e.preventDefault();
    const q = term.trim();
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  }

  return (
    <header className="sticky top-0 z-40 bg-white">
      <div className="border-b border-line bg-wash">
        <div className="shell flex h-9 items-center justify-between text-[12px] text-body">
          <p className="truncate">
            Free delivery over <span className="font-semibold text-ink">EGP 2,000</span>
            <span className="hidden sm:inline"> · 30-day returns · Cash on delivery</span>
          </p>
          <div className="hidden items-center gap-5 sm:flex">
            <Link href="/track" className="hover:text-ink">Track order</Link>
            <Link href="/account" className="hover:text-ink">My account</Link>
            <span className="text-muted">Sun–Thu, 11am–7pm</span>
          </div>
        </div>
      </div>

      <div className="shell flex items-center gap-3 py-3 lg:gap-6">
        <button
          type="button"
          aria-label="Menu"
          onClick={() => setMenu((v) => !v)}
          className="flex h-9 w-9 flex-col items-center justify-center gap-[5px] lg:hidden"
        >
          <span className="h-0.5 w-5 bg-ink" />
          <span className="h-0.5 w-5 bg-ink" />
          <span className="h-0.5 w-5 bg-ink" />
        </button>

        <Link href="/" className="shrink-0 text-[22px] font-extrabold tracking-[-0.03em]">
          Aura<span className="text-deal">Mart</span>
        </Link>

        <form onSubmit={search} className="hidden flex-1 items-center lg:flex">
          <div className="relative w-full">
            <input
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="Search coats, knits, jeans…"
              className="w-full rounded-l-card border border-r-0 border-line bg-white py-2.5 pl-4 pr-3 text-[14px] placeholder:text-muted focus:border-ink focus:outline-none"
            />
          </div>
          <button type="submit" className="rounded-r-card bg-ink px-6 py-2.5 text-[13px] font-semibold text-white">
            Search
          </button>
        </form>

        <div className="ml-auto flex items-center gap-4 lg:gap-6">
          <Link href={user ? "/account" : "/login"} className="flex items-center gap-2 text-[13px] font-semibold">
            <span className="hidden sm:inline">{user ? user.name.split(" ")[0] : "Sign in"}</span>
            <span className="sm:hidden">Account</span>
          </Link>
          <Link href="/cart" className="flex items-center gap-2 text-[13px] font-semibold">
            <span className="relative inline-flex h-6 w-6 items-center justify-center">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-5 w-5">
                <path d="M6 7h12l-1.2 11.2a2 2 0 0 1-2 1.8H9.2a2 2 0 0 1-2-1.8L6 7Z" />
                <path d="M9.5 7V6a2.5 2.5 0 0 1 5 0v1" />
              </svg>
              <span className="absolute -right-1.5 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-deal px-1 text-[10px] font-bold text-white">
                {count}
              </span>
            </span>
            <span className="hidden pl-1.5 sm:inline">Bag</span>
          </Link>
        </div>
      </div>

      <div className="border-y border-line">
        <div className="relative">
          <div className="shell flex snap-x items-center gap-5 overflow-x-auto py-2.5 pr-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-6 lg:pr-0">
            {CATEGORIES.map((c) => (
              <Link
                key={c.label}
                href={c.href}
                className={`shrink-0 snap-start whitespace-nowrap text-[13px] font-medium hover:text-deal ${
                  c.label === "Sale" ? "text-deal" : "text-body"
                }`}
              >
                {c.label}
              </Link>
            ))}
          </div>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-white via-white/80 to-transparent lg:hidden"
          />
        </div>
      </div>

      <form onSubmit={search} className="shell flex items-center gap-2 border-b border-line py-2 lg:hidden">
        <input
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder="Search products…"
          className="w-full rounded-card border border-line px-3 py-2 text-[14px] placeholder:text-muted focus:border-ink focus:outline-none"
        />
        <button type="submit" className="rounded-card bg-ink px-4 py-2 text-[13px] font-semibold text-white">
          Go
        </button>
      </form>

      {menu && (
        <div className="border-b border-line bg-white px-4 py-3 lg:hidden">
          <div className="grid grid-cols-2 gap-2">
            {CATEGORIES.map((c) => (
              <Link key={c.label} href={c.href} className="rounded-card border border-line px-3 py-2 text-[13px]">
                {c.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}

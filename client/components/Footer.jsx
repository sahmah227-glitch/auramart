"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const COLUMNS = [
  {
    title: "Shop",
    links: [
      ["New in", "/shop?new=true"],
      ["Best sellers", "/shop?sort=best"],
      ["Sale", "/shop?sale=true"],
      ["Coats & jackets", "/shop?category=outerwear"],
      ["Knitwear", "/shop?category=knitwear"],
    ],
  },
  {
    title: "Help",
    links: [
      ["Track an order", "/track"],
      ["My account", "/account"],
      ["Delivery", "/shop"],
      ["Returns", "/shop"],
      ["Size guide", "/shop"],
    ],
  },
  {
    title: "About",
    links: [
      ["The studio", "/shop"],
      ["Contact", "/shop"],
      ["Care and repairs", "/shop"],
    ],
  },
];

export default function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className="mt-16 border-t border-line bg-wash">
      <div className="shell grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-[20px] font-extrabold tracking-[-0.03em]">
            Aura<span className="text-deal">Mart</span>
          </p>
          <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-body">
            Clothing made in short runs in Cairo. Delivered across Egypt, cash on delivery, 30 days
            to change your mind.
          </p>
          <p className="mt-4 text-[13px] text-muted">
            12 Sabry Abou Alam St, Downtown Cairo
            <br />
            Sun–Thu, 11am–7pm · 02 2735 4411
          </p>
        </div>

        {COLUMNS.map((col) => (
          <div key={col.title}>
            <p className="text-[13px] font-bold text-ink">{col.title}</p>
            <ul className="mt-3 space-y-2 text-[13px] text-body">
              {col.links.map(([label, href]) => (
                <li key={label}>
                  <Link href={href} className="hover:text-ink hover:underline">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-line">
        <div className="shell flex flex-col gap-2 py-4 text-[12px] text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} AuraMart. All prices in Egyptian pounds, VAT included.</p>
          <p>Cash on delivery · Visa · Mastercard · ValU instalments</p>
        </div>
      </div>
    </footer>
  );
}

import { Suspense } from "react";
import OrderClient from "@/components/OrderClient";

export default function AccountOrderPage() {
  return (
    <Suspense fallback={<div className="shell py-24 text-sm text-graphite">Looking up your order…</div>}>
      <OrderClient />
    </Suspense>
  );
}

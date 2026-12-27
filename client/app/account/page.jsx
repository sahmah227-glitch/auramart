import { Suspense } from "react";
import AccountClient from "@/components/AccountClient";

export default function AccountPage() {
  return (
    <Suspense fallback={<div className="shell py-24 text-sm text-graphite">Loading your account…</div>}>
      <AccountClient />
    </Suspense>
  );
}

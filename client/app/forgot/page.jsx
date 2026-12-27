import { Suspense } from "react";
import { ForgotForm } from "@/components/AuthForms";

export default function Page() {
  return (
    <Suspense fallback={<div className="shell py-24 text-sm text-graphite">Loading…</div>}>
      <ForgotForm />
    </Suspense>
  );
}

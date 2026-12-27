import { Suspense } from "react";
import { ResetForm } from "@/components/AuthForms";

export default function Page() {
  return (
    <Suspense fallback={<div className="shell py-24 text-sm text-graphite">Loading…</div>}>
      <ResetForm />
    </Suspense>
  );
}

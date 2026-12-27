import { Suspense } from "react";
import { RegisterForm } from "@/components/AuthForms";

export default function Page() {
  return (
    <Suspense fallback={<div className="shell py-24 text-sm text-graphite">Loading…</div>}>
      <RegisterForm />
    </Suspense>
  );
}

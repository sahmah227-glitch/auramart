import { Suspense } from "react";
import { LoginForm } from "@/components/AuthForms";

export default function Page() {
  return (
    <Suspense fallback={<div className="shell py-24 text-sm text-graphite">Loading…</div>}>
      <LoginForm />
    </Suspense>
  );
}

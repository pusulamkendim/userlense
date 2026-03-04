"use client";

import { Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { ResetPasswordPage } from "@userlense/ui";

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const router = useRouter();

  return (
    <ResetPasswordPage
      token={token}
      onSuccess={() => router.push("/login")}
      onNavigateLogin={() => router.push("/login")}
    />
  );
}

export default function ResetPassword() {
  return (
    <Suspense fallback={<div className="auth-page"><div className="auth-card" /></div>}>
      <ResetPasswordContent />
    </Suspense>
  );
}

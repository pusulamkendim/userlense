"use client";

import { Suspense } from "react";
import { OAuthCallbackPage } from "@userlense/ui";
import { useRouter, useSearchParams } from "next/navigation";

function CallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  return (
    <OAuthCallbackPage
      code={searchParams.get("code")}
      error={searchParams.get("error")}
      onSuccess={() => router.push("/dashboard")}
      onNavigateLogin={() => router.push("/login")}
    />
  );
}

export default function AuthCallback() {
  return (
    <Suspense fallback={<div className="auth-page"><div className="auth-card" /></div>}>
      <CallbackContent />
    </Suspense>
  );
}

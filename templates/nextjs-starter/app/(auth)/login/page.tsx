"use client";

import { Suspense } from "react";
import { LoginPage } from "@userlense/ui";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/userlense";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const registered = searchParams.get("registered") === "true";

  return (
    <LoginPage
      onSuccess={() => router.push("/dashboard")}
      onNavigateRegister={() => router.push("/register")}
      onForgotPassword={() => router.push("/forgot-password")}
      showSocial
      socialProviders={["google", "github"]}
      onSocialLogin={(provider) => {
        window.location.href = authClient.getOAuthUrl(
          provider,
          `${window.location.origin}/auth/callback`,
        );
      }}
      notice={
        registered
          ? {
              type: "info",
              title: "Check your inbox",
              description:
                "We sent a verification link to your email. Click the link to activate your account before signing in.",
            }
          : undefined
      }
    />
  );
}

export default function Login() {
  return (
    <Suspense fallback={<div className="auth-page"><div className="auth-card" /></div>}>
      <LoginContent />
    </Suspense>
  );
}

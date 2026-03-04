"use client";

import { LoginPage } from "@userlense/ui";
import { useRouter } from "next/navigation";

export default function Login() {
  const router = useRouter();

  return (
    <LoginPage
      onSuccess={() => router.push("/dashboard")}
      onNavigateRegister={() => router.push("/register")}
      onForgotPassword={() => router.push("/forgot-password")}
      showSocial
      socialProviders={["google", "github"]}
      // TODO: Wire up to your OAuth provider (e.g. NextAuth, Auth.js)
      onSocialLogin={(provider) => {
        router.push(`/api/auth/${provider}`);
      }}
    />
  );
}

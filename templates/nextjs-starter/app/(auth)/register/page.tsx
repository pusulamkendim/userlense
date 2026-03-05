"use client";

import { RegisterPage } from "@userlense/ui";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/userlense";

export default function Register() {
  const router = useRouter();

  return (
    <RegisterPage
      onSuccess={() => router.push("/login?registered=true")}
      onNavigateLogin={() => router.push("/login")}
      showNameFields
      // TODO: Update these URLs to your actual pages
      termsUrl="/terms"
      privacyUrl="/privacy"
      showSocial
      socialProviders={["google", "github"]}
      onSocialLogin={(provider) => {
        window.location.href = authClient.getOAuthUrl(
          provider,
          `${window.location.origin}/auth/callback`,
        );
      }}
    />
  );
}

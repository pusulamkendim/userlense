"use client";

import { ForgotPasswordPage } from "@userlense/ui";
import { useRouter } from "next/navigation";

export default function ForgotPassword() {
  const router = useRouter();

  return (
    <ForgotPasswordPage
      onNavigateLogin={() => router.push("/login")}
    />
  );
}

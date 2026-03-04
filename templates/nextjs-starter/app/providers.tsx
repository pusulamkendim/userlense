"use client";

import type { ReactNode } from "react";
import { AuthProvider } from "@userlense/react";
import { ToastProvider, AuthEventToastBridge, UserlenseTheme } from "@userlense/ui";
import "@userlense/ui/styles";
import "@userlense/ui/reset";
import { authClient } from "@/lib/userlense";

export function Providers({ children }: { children: ReactNode }) {
  return (
    // TODO: Change theme to "dark" or "system" to follow OS preference
    <UserlenseTheme theme="light">
      <AuthProvider client={authClient}>
        <ToastProvider>
          {/* Converts auth events (session_expired, limit_exceeded, etc.) to toast notifications */}
          <AuthEventToastBridge />
          {children}
        </ToastProvider>
      </AuthProvider>
    </UserlenseTheme>
  );
}

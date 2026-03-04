import { useAuthEvents } from "@userlense/react";
import { useToast } from "../Toast/useToast";
import type { AuthEventPayload } from "@userlense/client";

/**
 * Invisible component that bridges auth events to toast notifications.
 * Place inside AuthProvider, alongside ToastProvider.
 */
export function AuthEventToastBridge() {
  const { addToast } = useToast();

  useAuthEvents("session_expired", () => {
    addToast({
      type: "error",
      title: "Session expired",
      message: "Please sign in again to continue.",
    });
  });

  useAuthEvents("limit_exceeded", (payload?: AuthEventPayload) => {
    const msg = payload?.reset_at !== undefined
      ? `Resets at ${payload.reset_at}`
      : "Please upgrade your plan.";
    addToast({
      type: "warning",
      title: "Usage limit reached",
      message: msg,
    });
  });

  useAuthEvents("permission_denied", () => {
    addToast({
      type: "warning",
      title: "Access denied",
      message: "You don't have permission for this action.",
    });
  });

  return null;
}

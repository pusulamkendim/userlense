"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@userlense/react";
import { useToast, SettingsView } from "@userlense/ui";
import type { SettingsSectionConfig } from "@userlense/ui";
import { useRouter } from "next/navigation";

export default function Settings() {
  const { isAuthenticated, isLoading } = useAuth();
  const { addToast } = useToast();
  const router = useRouter();

  // TODO: Load these values from your settings API on mount
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [marketingEmails, setMarketingEmails] = useState(false);
  const [twoFactor, setTwoFactor] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading) return null;

  // TODO: Extend or replace these sections for your app's settings
  const sections: SettingsSectionConfig[] = [
    {
      key: "notifications",
      title: "Notifications",
      description: "Choose what updates you receive",
      items: [
        {
          key: "email-notifs",
          label: "Email notifications",
          description: "Receive important account alerts via email",
          control: {
            type: "toggle",
            checked: emailNotifs,
            onChange: () => {
              setEmailNotifs((v) => !v);
              // TODO: Persist to your API: PATCH /api/settings { emailNotifs: !emailNotifs }
              addToast({ type: "success", title: "Saved", message: "Notification preference updated" });
            },
          },
        },
        {
          key: "marketing",
          label: "Marketing emails",
          description: "Product updates, tips, and offers",
          control: {
            type: "toggle",
            checked: marketingEmails,
            onChange: () => {
              setMarketingEmails((v) => !v);
            },
          },
        },
      ],
    },
    {
      key: "security",
      title: "Security",
      description: "Manage your account security",
      items: [
        {
          key: "2fa",
          label: "Two-factor authentication",
          description: "Require a code in addition to your password",
          control: {
            type: "toggle",
            checked: twoFactor,
            onChange: () => {
              setTwoFactor((v) => !v);
              addToast({ type: "info", title: "2FA", message: twoFactor ? "Disabled" : "Enabled" });
            },
          },
        },
        {
          key: "sessions",
          label: "Active sessions",
          description: "Sign out all other logged-in devices",
          control: {
            type: "button",
            label: "Manage sessions",
            variant: "secondary",
            // TODO: Implement session management
            onClick: () => addToast({ type: "info", title: "Sessions", message: "Feature coming soon" }),
          },
        },
        {
          key: "delete",
          label: "Delete account",
          description: "Permanently remove your account and all data",
          control: {
            type: "button",
            label: "Delete account",
            variant: "danger",
            // TODO: Show a confirmation modal before proceeding
            onClick: () =>
              addToast({
                type: "warning",
                title: "Account deletion",
                message: "Please contact support to delete your account",
              }),
          },
        },
      ],
    },
  ];

  return (
    <div style={{ padding: 28, maxWidth: 720, margin: "0 auto" }}>
      <SettingsView
        addToast={addToast}
        sections={sections}
        onChangePassword={() =>
          addToast({ type: "info", title: "Password reset", message: "Check your email for a reset link" })
        }
        onManageSessions={() =>
          addToast({ type: "info", title: "Sessions", message: "Feature coming soon" })
        }
      />
    </div>
  );
}

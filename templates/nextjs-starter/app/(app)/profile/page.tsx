"use client";

import { useEffect } from "react";
import { useAuth } from "@userlense/react";
import { ProfileHeader, PlanCard, PermissionBadges } from "@userlense/ui";
import type { UsageEntry } from "@userlense/ui";
import { useRouter } from "next/navigation";

// TODO: Replace with real usage data from your API
const usage: UsageEntry[] = [
  { label: "API Calls", used: "820K", limit: "2M", percentage: 41, color: "var(--info)" },
  { label: "Storage", used: "4.2 GB", limit: "10 GB", percentage: 42 },
];

export default function Profile() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading || !user) return null;

  // TODO: Derive display name and initials from your user model
  const displayName = user.email.split("@")[0] ?? user.email;
  const initials = displayName.slice(0, 2).toUpperCase();

  return (
    <div style={{ padding: 28, maxWidth: 720, margin: "0 auto" }}>
      <ProfileHeader
        initials={initials}
        name={displayName}
        email={user.email}
        role={user.role}
        // TODO: Pass joinDate when available from your API, e.g. "January 2026"
        onEditClick={() => console.log("TODO: open edit profile modal")}
      />

      <PlanCard
        planName={user.plan}
        usage={usage}
        // TODO: Pass subscription billing info when available
        onUpgradeClick={() => router.push("/billing")}
        onBillingPortalClick={() => router.push("/billing/portal")}
      />

      <PermissionBadges permissions={user.permissions} />
    </div>
  );
}

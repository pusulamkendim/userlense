"use client";

import { DashboardLayout, Icon } from "@userlense/ui";
import type {
  StatItem,
  ActivityItem,
  TableColumn,
  SidebarNavItem,
  UsageEntry,
} from "@userlense/ui";
import { useRouter } from "next/navigation";

// ─── TODO: Replace with real data from your API ────────────────────────────
// Example: const { data: stats } = useSWR("/api/stats", fetcher);

const stats: StatItem[] = [
  {
    label: "Total Users",
    value: "1,284",
    change: "+12% this month",
    trend: "up",
    icon: <Icon.BarChart />,
  },
  {
    label: "API Calls",
    value: "820K",
    change: "2M limit",
    trend: "neutral",
    icon: <Icon.Activity />,
  },
  {
    label: "Active Sessions",
    value: "47",
    change: "+3 today",
    trend: "up",
    icon: <Icon.Shield />,
  },
  {
    label: "Errors",
    value: "2",
    change: "-8 vs yesterday",
    trend: "down",
    icon: <Icon.AlertTriangle />,
  },
];

const activity: ActivityItem[] = [
  {
    type: "success",
    text: (
      <>
        <strong>User login</strong> — admin@example.com
      </>
    ),
    time: "2 minutes ago",
  },
  {
    type: "info",
    text: (
      <>
        <strong>New registration</strong> — john@example.com
      </>
    ),
    time: "15 minutes ago",
  },
  {
    type: "warning",
    text: (
      <>
        <strong>Rate limit warning</strong> — 80% of API quota used
      </>
    ),
    time: "1 hour ago",
  },
  {
    type: "error",
    text: (
      <>
        <strong>Failed login attempt</strong> — unknown@example.com
      </>
    ),
    time: "3 hours ago",
  },
];

// TODO: Define columns that match your data shape
const tableColumns: TableColumn[] = [
  { key: "user", header: "User" },
  { key: "action", header: "Action" },
  {
    key: "status",
    header: "Status",
    render: (v) => (
      <span
        style={{ color: v === "success" ? "var(--success)" : "var(--error)", fontWeight: 500 }}
      >
        {String(v)}
      </span>
    ),
  },
  { key: "time", header: "Time" },
];

const tableRows: Record<string, unknown>[] = [
  { user: "admin@example.com", action: "login", status: "success", time: "2m ago" },
  { user: "john@example.com", action: "register", status: "success", time: "15m ago" },
  { user: "unknown@example.com", action: "login", status: "error", time: "3h ago" },
];

const usage: UsageEntry[] = [
  { label: "API Calls", used: "820K", limit: "2M", percentage: 41, color: "var(--info)" },
  { label: "Storage", used: "4.2 GB", limit: "10 GB", percentage: 42 },
  { label: "Team Seats", used: 3, limit: 5, percentage: 60, color: "var(--warning)" },
];
// ───────────────────────────────────────────────────────────────────────────

// TODO: Customise sidebar navigation items for your app
const sidebarItems: SidebarNavItem[] = [
  { id: "overview", label: "Overview", icon: <Icon.Home /> },
  { id: "activity", label: "Activity Log", icon: <Icon.Activity /> },
  { id: "profile", label: "Profile", icon: <Icon.User /> },
  { id: "settings", label: "Settings", icon: <Icon.Settings /> },
];

export default function Dashboard() {
  const router = useRouter();

  return (
    <DashboardLayout
      sidebarItems={sidebarItems}
      stats={stats}
      activity={activity}
      tableColumns={tableColumns}
      tableRows={tableRows}
      usage={usage}
      onUnauthenticated={() => router.push("/login")}
      onNavigate={(target) => {
        // TODO: Map nav targets to your routes
        if (target === "login") router.push("/login");
        if (target === "profile") router.push("/profile");
        if (target === "settings") router.push("/settings");
      }}
    />
  );
}

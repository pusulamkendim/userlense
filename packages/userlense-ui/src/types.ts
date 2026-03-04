/**
 * Convenience re-exports of all shared data types.
 * Import from "@userlense/ui" or directly from this module.
 */

export type { SidebarNavItem, SidebarProps } from "./components/dashboard/Sidebar";
export type { StatItem, StatsGridProps } from "./components/dashboard/StatsGrid";
export type { ActivityItem, ActivityListProps } from "./components/dashboard/ActivityList";
export type { TableColumn, DataTableProps } from "./components/dashboard/DataTable";
export type { UsageEntry, SubscriptionInfo, PlanCardProps } from "./components/profile/PlanCard";
export type { ProfileHeaderProps } from "./components/profile/ProfileHeader";
export type { PermissionBadgesProps } from "./components/profile/PermissionBadges";
export type {
  SettingsControl,
  SettingsToggleControl,
  SettingsButtonControl,
  SettingsNodeControl,
  SettingsItemConfig,
  SettingsSectionConfig,
  SettingsViewProps,
} from "./components/settings/SettingsView";
export type { LoginPageProps } from "./components/auth/LoginPage";
export type { RegisterPageProps } from "./components/auth/RegisterPage";
export type { DashboardLayoutProps } from "./components/dashboard/DashboardLayout";

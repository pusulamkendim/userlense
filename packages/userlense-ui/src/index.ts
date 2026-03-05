// Theme
export { UserlenseTheme } from "./components/theme/UserlenseTheme";
export type { UserlenseThemeProps } from "./components/theme/UserlenseTheme";
export { loadUserlenseFonts } from "./loadFonts";

// Icons
export { Icon } from "./icons";

// Toast
export { ToastProvider, ToastContext } from "./components/Toast/ToastProvider";
export type { ToastItem, AddToastOptions, ToastContextValue } from "./components/Toast/ToastProvider";
export { ToastContainer } from "./components/Toast/ToastContainer";
export { useToast } from "./components/Toast/useToast";

// Shared
export { Button } from "./components/shared/Button";
export { Input } from "./components/shared/Input";
export { Badge } from "./components/shared/Badge";
export { Alert } from "./components/shared/Alert";
export { Modal } from "./components/shared/Modal";
export { Avatar } from "./components/shared/Avatar";

// Auth
export { LoginPage } from "./components/auth/LoginPage";
export type { LoginPageProps } from "./components/auth/LoginPage";
export { RegisterPage } from "./components/auth/RegisterPage";
export type { RegisterPageProps } from "./components/auth/RegisterPage";
export { PasswordStrength, getPasswordStrength } from "./components/auth/PasswordStrength";
export { VerifyEmailPage } from "./components/auth/VerifyEmailPage";
export type { VerifyEmailPageProps } from "./components/auth/VerifyEmailPage";
export { ForgotPasswordPage } from "./components/auth/ForgotPasswordPage";
export type { ForgotPasswordPageProps } from "./components/auth/ForgotPasswordPage";
export { ResetPasswordPage } from "./components/auth/ResetPasswordPage";
export type { ResetPasswordPageProps } from "./components/auth/ResetPasswordPage";
export { OAuthCallbackPage } from "./components/auth/OAuthCallbackPage";
export type { OAuthCallbackPageProps } from "./components/auth/OAuthCallbackPage";

// Dashboard
export { DashboardLayout } from "./components/dashboard/DashboardLayout";
export type { DashboardLayoutProps } from "./components/dashboard/DashboardLayout";
export { AuthEventToastBridge } from "./components/dashboard/AuthEventToastBridge";
export { Sidebar } from "./components/dashboard/Sidebar";
export type { SidebarNavItem, SidebarProps } from "./components/dashboard/Sidebar";
export { StatsGrid } from "./components/dashboard/StatsGrid";
export type { StatItem, StatsGridProps } from "./components/dashboard/StatsGrid";
export { ActivityList } from "./components/dashboard/ActivityList";
export type { ActivityItem, ActivityListProps } from "./components/dashboard/ActivityList";
export { DataTable } from "./components/dashboard/DataTable";
export type { TableColumn, DataTableProps } from "./components/dashboard/DataTable";
export { UsageBar } from "./components/dashboard/UsageBar";

// Profile
export { ProfileHeader } from "./components/profile/ProfileHeader";
export type { ProfileHeaderProps } from "./components/profile/ProfileHeader";
export { PlanCard } from "./components/profile/PlanCard";
export type { UsageEntry, SubscriptionInfo, PlanCardProps } from "./components/profile/PlanCard";
export { PermissionBadges } from "./components/profile/PermissionBadges";
export type { PermissionBadgesProps } from "./components/profile/PermissionBadges";

// Settings
export { SettingsView } from "./components/settings/SettingsView";
export type {
  SettingsControl,
  SettingsToggleControl,
  SettingsButtonControl,
  SettingsNodeControl,
  SettingsItemConfig,
  SettingsSectionConfig,
  SettingsViewProps,
} from "./components/settings/SettingsView";
export { SettingsSection } from "./components/settings/SettingsSection";
export { Toggle } from "./components/settings/Toggle";


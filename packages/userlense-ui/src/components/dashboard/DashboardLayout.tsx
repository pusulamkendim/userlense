import { useState, useEffect, useCallback } from "react";
import type { ReactNode } from "react";
import { useAuth } from "@userlense/react";
import { Icon } from "../../icons";
import { Sidebar } from "./Sidebar";
import type { SidebarNavItem } from "./Sidebar";
import { StatsGrid } from "./StatsGrid";
import type { StatItem } from "./StatsGrid";
import { ActivityList } from "./ActivityList";
import type { ActivityItem } from "./ActivityList";
import { DataTable } from "./DataTable";
import type { TableColumn } from "./DataTable";
import { ProfileHeader } from "../profile/ProfileHeader";
import { PlanCard } from "../profile/PlanCard";
import type { UsageEntry } from "../profile/PlanCard";
import { PermissionBadges } from "../profile/PermissionBadges";
import { SettingsView } from "../settings/SettingsView";
import { useToast } from "../Toast/useToast";

const defaultNavItems: SidebarNavItem[] = [
  { id: "overview", label: "Overview", icon: <Icon.Home /> },
  { id: "activity", label: "Activity Log", icon: <Icon.Activity /> },
  { id: "profile", label: "Profile & Plan", icon: <Icon.User /> },
  { id: "settings", label: "Settings", icon: <Icon.Settings /> },
];

const tabTitles: Record<string, string> = {
  overview: "Overview",
  activity: "Activity Log",
  profile: "Profile & Plan",
  settings: "Settings",
};

export interface DashboardLayoutProps {
  /** Override sidebar navigation items. Default: Overview / Activity Log / Profile / Settings */
  sidebarItems?: SidebarNavItem[];
  /** Extra content in the sidebar footer, above the sign-out button */
  sidebarFooter?: ReactNode;
  /**
   * Custom header action buttons slot.
   * When provided, replaces the default Refresh and New buttons.
   */
  headerActions?: ReactNode;
  /**
   * Main content slot.
   * When provided, the built-in tab routing is disabled and this content is rendered directly.
   */
  children?: ReactNode;
  /** Called when the user is not authenticated (use to redirect to login) */
  onUnauthenticated?: () => void;
  /** Called on navigation events, e.g. after logout → "login" */
  onNavigate?: (target: string) => void;
  /** Custom logo area for the sidebar */
  logo?: ReactNode;
  /** App name shown in the sidebar logo area. Default: "Userlense" */
  appName?: string;
  /** Override plan badge in the sidebar. Default: user.plan from useAuth() */
  planBadge?: string;
  /** Override display name in the sidebar. Default: user.email */
  userName?: string;
  /** Override avatar initials in the sidebar. Default: first 2 chars of email */
  userInitials?: string;
  // ── Built-in tab data (used when children is undefined) ──────────────
  /** Stats cards shown in the overview tab */
  stats?: StatItem[];
  /** Activity items shown in the overview and activity tabs */
  activity?: ActivityItem[];
  /**
   * Column definitions for the overview table.
   * When provided along with tableRows, a DataTable is rendered in the overview tab.
   */
  tableColumns?: TableColumn[];
  /**
   * Row data for the overview table (plain objects keyed by tableColumns[n].key).
   * Requires tableColumns to be set as well.
   */
  tableRows?: Record<string, unknown>[];
  /** Usage entries shown in the profile tab's PlanCard */
  usage?: UsageEntry[];
}

export function DashboardLayout({
  sidebarItems,
  sidebarFooter,
  headerActions,
  children,
  onUnauthenticated,
  onNavigate,
  logo,
  appName,
  planBadge,
  userName,
  userInitials,
  stats = [],
  activity = [],
  tableColumns,
  tableRows = [],
  usage = [],
}: DashboardLayoutProps) {
  const { addToast } = useToast();
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const navItems = sidebarItems ?? defaultNavItems;
  const [activeTab, setActiveTab] = useState(navItems[0]?.id ?? "overview");

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      onUnauthenticated?.();
    }
  }, [isLoading, isAuthenticated, onUnauthenticated]);

  const handleLogout = useCallback(async () => {
    await logout();
    addToast({ type: "neutral", title: "Signed out", message: "See you later!" });
    onNavigate?.("login");
  }, [logout, addToast, onNavigate]);

  if (isLoading) {
    return (
      <div
        className="dashboard"
        style={{
          minHeight: "calc(100vh - 56px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <span className="spinner" style={{ width: 32, height: 32 }} />
      </div>
    );
  }

  if (!isAuthenticated || user === null) {
    return null;
  }

  const displayName = userName ?? user.email;
  const displayInitials = userInitials ?? user.email.slice(0, 2).toUpperCase();

  const defaultHeaderActions = (
    <>
      <button
        className="btn btn-secondary btn-sm"
        onClick={() =>
          addToast({ type: "success", title: "Data refreshed", message: "Last updated: just now" })
        }
      >
        Refresh
      </button>
      <button
        className="btn btn-primary btn-sm"
        onClick={() =>
          addToast({ type: "info", title: "New item", message: "Opening creation form..." })
        }
      >
        + New
      </button>
    </>
  );

  return (
    <div className="dashboard" style={{ minHeight: "calc(100vh - 56px)" }}>
      <Sidebar
        navItems={navItems}
        activeItem={activeTab}
        onItemClick={setActiveTab}
        {...(logo !== undefined ? { logo } : {})}
        {...(appName !== undefined ? { appName } : {})}
        {...(planBadge !== undefined ? { planBadge } : {})}
        {...(userName !== undefined ? { userName: displayName } : {})}
        {...(userInitials !== undefined ? { userInitials: displayInitials } : {})}
        onUserClick={() => setActiveTab("profile")}
        onNotificationsClick={() =>
          addToast({ type: "info", title: "Notifications", message: "You have unread notifications." })
        }
        onLogout={() => void handleLogout()}
        {...(sidebarFooter !== undefined ? { footer: sidebarFooter } : {})}
      />

      <div className="dashboard-main">
        <div className="dashboard-header">
          <span className="dashboard-title">{tabTitles[activeTab] ?? activeTab}</span>
          <div className="dashboard-header-actions">
            {headerActions !== undefined ? headerActions : defaultHeaderActions}
          </div>
        </div>

        <div className="dashboard-content">
          {children !== undefined ? (
            children
          ) : (
            <>
              {activeTab === "overview" && (
                <div className="animate-fade">
                  <StatsGrid stats={stats} />
                  <div className="content-grid">
                    {tableColumns !== undefined && tableRows.length > 0 && (
                      <DataTable
                        columns={tableColumns}
                        rows={tableRows}
                        title="Recent Activity"
                        subtitle="Last 30 days"
                        onViewAll={() => setActiveTab("activity")}
                      />
                    )}
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                      <div className="card">
                        <div className="card-header">
                          <div className="card-title">Recent Activity</div>
                        </div>
                        <ActivityList items={activity.slice(0, 4)} />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "activity" && (
                <div className="animate-fade">
                  <div className="card">
                    <div className="card-header">
                      <div>
                        <div className="card-title">All Activities</div>
                        <div className="card-subtitle">{activity.length} records</div>
                      </div>
                    </div>
                    <ActivityList items={activity} />
                  </div>
                </div>
              )}

              {activeTab === "profile" && (
                <div className="animate-fade">
                  <ProfileHeader
                    initials={displayInitials}
                    name={displayName}
                    email={user.email}
                    role={user.role}
                    onEditClick={() =>
                      addToast({ type: "info", title: "Edit profile", message: "Opening form..." })
                    }
                  />
                  <PlanCard
                    planName={user.plan}
                    usage={usage}
                    onBillingPortalClick={() =>
                      addToast({
                        type: "info",
                        title: "Billing",
                        message: "Opening Stripe Customer Portal...",
                      })
                    }
                    onUpgradeClick={() =>
                      addToast({
                        type: "success",
                        title: "Upgrade Plan",
                        message: "Showing upgrade options...",
                      })
                    }
                  />
                  <PermissionBadges permissions={user.permissions} />
                </div>
              )}

              {activeTab === "settings" && (
                <SettingsView addToast={addToast} />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

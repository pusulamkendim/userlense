import type { ReactNode } from "react";
import { useAuth } from "@userlense/react";
import { Icon } from "../../icons";

/** Navigation item for the sidebar */
export interface SidebarNavItem {
  /** Unique identifier used for active-state comparison */
  id: string;
  /** Display label */
  label: string;
  /** Icon element */
  icon: ReactNode;
  /** Optional badge text (e.g. unread count) */
  badge?: string;
}

export interface SidebarProps {
  /** Navigation items to display in the main menu */
  navItems: SidebarNavItem[];
  /** ID of the currently active item */
  activeItem: string;
  /** Called when a nav item is clicked */
  onItemClick: (id: string) => void;
  /** Custom logo area replacing the default Userlense icon + name */
  logo?: ReactNode;
  /** App name shown next to the default logo mark. Default: "Userlense" */
  appName?: string;
  /** Override the plan badge text. Default: user.plan from useAuth() */
  planBadge?: string;
  /** Override the display name. Default: user.email from useAuth() */
  userName?: string;
  /** Override the avatar initials. Default: first 2 chars of email */
  userInitials?: string;
  /** Called when the user profile area is clicked */
  onUserClick?: () => void;
  /** Called when the sign-out button is clicked */
  onLogout?: () => void;
  /** Called when the Notifications item is clicked */
  onNotificationsClick?: () => void;
  /** Badge text for the notifications item */
  notifBadge?: string;
  /** Extra content rendered in the footer, above the sign-out button */
  footer?: ReactNode;
}

export function Sidebar({
  navItems,
  activeItem,
  onItemClick,
  logo,
  appName = "Userlense",
  planBadge,
  userName,
  userInitials,
  onUserClick,
  onLogout,
  onNotificationsClick,
  notifBadge,
  footer,
}: SidebarProps) {
  const { user } = useAuth();

  const displayName = userName ?? user?.email ?? "";
  const displayEmail = user?.email ?? "";
  const displayInitials =
    userInitials ?? (user?.email !== undefined ? user.email.slice(0, 2).toUpperCase() : "??");
  const displayPlanBadge = planBadge ?? user?.plan;

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        {logo !== undefined ? (
          logo
        ) : (
          <>
            <div className="sidebar-logo-mark">
              <Icon.Userlense />
            </div>
            <span className="sidebar-logo-name">{appName}</span>
          </>
        )}
        {displayPlanBadge !== undefined && (
          <span className="sidebar-logo-badge">{displayPlanBadge}</span>
        )}
      </div>

      <div className="sidebar-nav">
        <div className="sidebar-section">
          <div className="sidebar-section-label">Main Menu</div>
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`sidebar-item ${activeItem === item.id ? "active" : ""}`}
              onClick={() => onItemClick(item.id)}
            >
              {item.icon} {item.label}
              {item.badge !== undefined && (
                <span className="sidebar-item-badge">{item.badge}</span>
              )}
            </button>
          ))}
        </div>

        <div className="sidebar-section">
          <div className="sidebar-section-label">Notifications</div>
          <button className="sidebar-item" onClick={onNotificationsClick}>
            <Icon.Bell /> Notifications
            {notifBadge !== undefined && (
              <span className="sidebar-item-badge">{notifBadge}</span>
            )}
          </button>
        </div>
      </div>

      <div className="sidebar-footer">
        <div className="sidebar-user" onClick={onUserClick}>
          <div className="avatar avatar-sm">{displayInitials}</div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{displayName}</div>
            <div className="sidebar-user-email">{displayEmail}</div>
          </div>
        </div>
        {footer !== undefined && footer}
        {onLogout !== undefined && (
          <button
            className="sidebar-item"
            style={{ color: "var(--error)", marginTop: 4 }}
            onClick={onLogout}
          >
            <Icon.LogOut /> Sign out
          </button>
        )}
      </div>
    </div>
  );
}

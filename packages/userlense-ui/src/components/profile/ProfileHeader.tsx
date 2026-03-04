import type { ReactNode } from "react";
import { Icon } from "../../icons";

export interface ProfileHeaderProps {
  /** Two-letter initials displayed in the avatar */
  initials: string;
  /** Full display name */
  name: string;
  /** Email address */
  email: string;
  /** Role label displayed next to the shield icon. Default: "User" */
  role?: string;
  /** Membership date string, e.g. "January 2026" */
  joinDate?: string;
  /** Called when the Edit button is clicked */
  onEditClick?: () => void;
  /** Optional extra metadata rendered after joinDate */
  extra?: ReactNode;
}

export function ProfileHeader({
  initials,
  name,
  email,
  role = "User",
  joinDate,
  onEditClick,
  extra,
}: ProfileHeaderProps) {
  return (
    <div className="profile-header">
      <div className="avatar avatar-lg">{initials}</div>
      <div className="profile-info">
        <div className="profile-name">{name}</div>
        <div className="profile-email">{email}</div>
        <div className="profile-meta">
          <span className="profile-meta-item">
            <Icon.Shield /> {role}
          </span>
          {joinDate !== undefined && (
            <span className="profile-meta-item">• Joined: {joinDate}</span>
          )}
          {extra !== undefined && (
            <span className="profile-meta-item">{extra}</span>
          )}
        </div>
      </div>
      {onEditClick !== undefined && (
        <button className="btn btn-secondary btn-sm" onClick={onEditClick}>
          Edit
        </button>
      )}
    </div>
  );
}

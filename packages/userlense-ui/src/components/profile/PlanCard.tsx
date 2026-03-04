import type { ReactNode } from "react";
import { Icon } from "../../icons";
import { UsageBar } from "../dashboard/UsageBar";

/** One usage metric row */
export interface UsageEntry {
  /** Metric label (e.g. "Token Usage") */
  label: string;
  /** Current usage formatted as string (e.g. "820K") */
  used: number | string;
  /** Limit formatted as string (e.g. "2M" or "unlimited") */
  limit: number | string;
  /** Percentage filled 0–100 */
  percentage: number;
  /** Bar fill colour. Default: var(--accent) */
  color?: string;
}

/** Subscription billing details */
export interface SubscriptionInfo {
  /** Billing status (e.g. "active", "past_due") */
  status: string;
  /** Human-readable next billing date */
  nextBilling: string;
  /** Formatted billing amount (e.g. "$29/mo") */
  amount: string;
}

export interface PlanCardProps {
  /** Current plan name (e.g. from useAuth().user.plan) */
  planName: string;
  /** Optional usage metrics to display */
  usage?: UsageEntry[];
  /** Optional subscription billing info */
  subscription?: SubscriptionInfo;
  /** Custom content rendered below the plan header */
  headerExtra?: ReactNode;
  /** Called when "Billing Portal" is clicked */
  onBillingPortalClick?: () => void;
  /** Called when "Upgrade Plan" is clicked */
  onUpgradeClick?: () => void;
}

export function PlanCard({
  planName,
  usage = [],
  subscription,
  headerExtra,
  onBillingPortalClick,
  onUpgradeClick,
}: PlanCardProps) {
  return (
    <div className="plan-card">
      <div className="plan-header">
        <Icon.Shield />
        <span className="plan-name">Current Plan</span>
        <span className="plan-badge">{planName}</span>
        <span className="badge badge-success" style={{ marginLeft: "auto" }}>
          Active
        </span>
      </div>
      {headerExtra !== undefined && (
        <div style={{ marginBottom: 12 }}>{headerExtra}</div>
      )}
      {subscription !== undefined && (
        <div style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 16 }}>
          Next billing:{" "}
          <strong style={{ color: "var(--text-primary)" }}>
            {subscription.nextBilling}
          </strong>{" "}
          · {subscription.amount}
        </div>
      )}
      {usage.length > 0 && (
        <div className="plan-limits">
          {usage.map((u, i) => (
            <UsageBar
              key={i}
              label={u.label}
              used={u.used}
              limit={u.limit}
              percentage={u.percentage}
              {...(u.color !== undefined ? { color: u.color } : {})}
            />
          ))}
        </div>
      )}
      <div style={{ marginTop: 16, display: "flex", gap: 8 }}>
        {onBillingPortalClick !== undefined && (
          <button className="btn btn-secondary btn-sm" onClick={onBillingPortalClick}>
            Billing Portal
          </button>
        )}
        {onUpgradeClick !== undefined && (
          <button className="btn btn-primary btn-sm" onClick={onUpgradeClick}>
            Upgrade Plan
          </button>
        )}
      </div>
    </div>
  );
}

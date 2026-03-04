import type { ReactNode } from "react";

/** A single stat card item */
export interface StatItem {
  /** Label shown above the value (e.g. "Total Users") */
  label: string;
  /** Formatted display value (e.g. "1,284" or "820K") */
  value: string;
  /** Supplementary change text (e.g. "+12%" or "2M limit") */
  change: string;
  /** Visual trend direction */
  trend: "up" | "down" | "neutral";
  /** Icon element rendered next to the label */
  icon: ReactNode;
}

export interface StatsGridProps {
  /** Array of stat card items to display */
  stats: StatItem[];
}

export function StatsGrid({ stats }: StatsGridProps) {
  return (
    <div className="stats-grid">
      {stats.map((s, i) => (
        <div
          className="stat-card"
          key={i}
          style={{ animationDelay: `${i * 60}ms` }}
        >
          <div className="stat-label">
            {s.icon} {s.label}
          </div>
          <div className="stat-value">{s.value}</div>
          <div className={`stat-change ${s.trend}`}>
            {s.trend === "up" && "↑"}
            {s.trend === "down" && "↓"} {s.change}
          </div>
        </div>
      ))}
    </div>
  );
}

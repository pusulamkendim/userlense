import type { ReactNode } from "react";

/** A single activity entry */
export interface ActivityItem {
  /** Colour category for the dot indicator */
  type: "success" | "info" | "warning" | "error";
  /** Main content — may include JSX for bold text, links, etc. */
  text: ReactNode;
  /** Human-readable relative timestamp (e.g. "2 minutes ago") */
  time: string;
}

export interface ActivityListProps {
  /** Items to render in the list */
  items: ActivityItem[];
}

const dotColors: Record<ActivityItem["type"], string> = {
  success: "#16a34a",
  info: "#2563eb",
  warning: "#d97706",
  error: "#dc2626",
};

export function ActivityList({ items }: ActivityListProps) {
  return (
    <div className="activity-list">
      {items.map((a, i) => (
        <div className="activity-item" key={i}>
          <div
            className="activity-dot"
            style={{ background: dotColors[a.type] }}
          />
          <div className="activity-body">
            <div className="activity-text">{a.text}</div>
            <div className="activity-time">{a.time}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

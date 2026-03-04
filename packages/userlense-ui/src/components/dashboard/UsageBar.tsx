interface UsageBarProps {
  label: string;
  used: number | string;
  limit: number | string;
  percentage: number;
  color?: string;
}

export function UsageBar({
  label,
  used,
  limit,
  percentage,
  color = "var(--accent)",
}: UsageBarProps) {
  return (
    <div className="plan-limit-item">
      <div className="plan-limit-label">
        <span className="plan-limit-name">{label}</span>
        <span className="plan-limit-value">
          {used} / {limit}
        </span>
      </div>
      <div className="usage-bar-wrap">
        <div className="usage-bar-track">
          <div
            className="usage-bar-fill"
            style={{ width: `${Math.min(percentage, 100)}%`, background: color }}
          />
        </div>
      </div>
    </div>
  );
}

export interface PermissionBadgesProps {
  /** List of permission strings to render as badges */
  permissions: string[];
  /** Card section title. Default: "Active Permissions" */
  title?: string;
}

export function PermissionBadges({
  permissions,
  title = "Active Permissions",
}: PermissionBadgesProps) {
  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">{title}</div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {permissions.map((p) => (
          <span
            key={p}
            className="badge badge-neutral"
            style={{ fontFamily: "var(--font-mono)", fontSize: 11.5 }}
          >
            {p}
          </span>
        ))}
      </div>
    </div>
  );
}

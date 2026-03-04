import type { CSSProperties, ReactNode } from "react";

interface SettingsSectionProps {
  title: string;
  description?: string;
  children: ReactNode;
  style?: CSSProperties;
}

export function SettingsSection({
  title,
  description,
  children,
  style,
}: SettingsSectionProps) {
  return (
    <div className="settings-section" style={style}>
      <div className="settings-section-header">
        <div className="settings-section-title">{title}</div>
        {description !== undefined && (
          <div className="settings-section-desc">{description}</div>
        )}
      </div>
      <div className="settings-section-body">{children}</div>
    </div>
  );
}

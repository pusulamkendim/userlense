import type { ReactNode } from "react";
import { Icon } from "../../icons";

interface AlertProps {
  type: "success" | "error" | "warning" | "info";
  title: string;
  description?: string;
  children?: ReactNode;
}

const alertIcons: Record<AlertProps["type"], ReactNode> = {
  success: <Icon.Check />,
  error: <Icon.X />,
  warning: <Icon.AlertTriangle />,
  info: <Icon.Info />,
};

export function Alert({ type, title, description, children }: AlertProps) {
  return (
    <div className={`alert alert-${type}`}>
      {alertIcons[type]}
      <div className="alert-body">
        <div className="alert-title">{title}</div>
        {description !== undefined && (
          <div className="alert-desc">{description}</div>
        )}
        {children}
      </div>
    </div>
  );
}

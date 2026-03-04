import { Icon } from "../../icons";
import type { ToastItem, ToastContextValue } from "./ToastProvider";

interface ToastContainerProps {
  toasts: ToastItem[];
  removeToast: ToastContextValue["removeToast"];
}

export function ToastContainer({ toasts, removeToast }: ToastContainerProps) {
  const icons: Record<ToastItem["type"], JSX.Element> = {
    success: (
      <svg className="toast-icon" viewBox="0 0 16 16" fill="none" stroke="#16a34a" strokeWidth="2">
        <circle cx="8" cy="8" r="6.5" />
        <polyline points="5,8 7,10.5 11,5.5" strokeLinecap="round" />
      </svg>
    ),
    error: (
      <svg className="toast-icon" viewBox="0 0 16 16" fill="none" stroke="#dc2626" strokeWidth="2">
        <circle cx="8" cy="8" r="6.5" />
        <line x1="5.5" y1="5.5" x2="10.5" y2="10.5" strokeLinecap="round" />
        <line x1="10.5" y1="5.5" x2="5.5" y2="10.5" strokeLinecap="round" />
      </svg>
    ),
    warning: (
      <svg className="toast-icon" viewBox="0 0 16 16" fill="none" stroke="#d97706" strokeWidth="1.5">
        <path d="M8 2L1.5 13.5h13L8 2z" />
        <line x1="8" y1="7" x2="8" y2="10" strokeLinecap="round" />
        <circle cx="8" cy="12" r="0.5" fill="#d97706" />
      </svg>
    ),
    info: (
      <svg className="toast-icon" viewBox="0 0 16 16" fill="none" stroke="#2563eb" strokeWidth="1.5">
        <circle cx="8" cy="8" r="6.5" />
        <line x1="8" y1="7" x2="8" y2="11" strokeLinecap="round" />
        <circle cx="8" cy="5" r="0.5" fill="#2563eb" />
      </svg>
    ),
    neutral: (
      <svg className="toast-icon" viewBox="0 0 16 16" fill="none" stroke="#706f6b" strokeWidth="1.5">
        <circle cx="8" cy="8" r="6.5" />
        <line x1="8" y1="7" x2="8" y2="11" strokeLinecap="round" />
        <circle cx="8" cy="5" r="0.5" fill="#706f6b" />
      </svg>
    ),
  };

  return (
    <div className="toast-container">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`toast ${toast.type} ${toast.leaving ? "leaving" : "entering"}`}
        >
          {icons[toast.type]}
          <div className="toast-body">
            {toast.title !== undefined && (
              <div className="toast-title">{toast.title}</div>
            )}
            {toast.message !== undefined && (
              <div className="toast-message">{toast.message}</div>
            )}
          </div>
          <button
            className="toast-close"
            onClick={() => removeToast(toast.id)}
          >
            <Icon.X />
          </button>
          <div
            className={`toast-progress ${toast.type}`}
            style={{
              animation: `progress ${toast.duration}ms linear forwards`,
            }}
          />
        </div>
      ))}
    </div>
  );
}

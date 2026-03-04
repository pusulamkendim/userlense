import type { InputHTMLAttributes, ReactNode } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  suffix?: ReactNode;
}

export function Input({ label, error, hint, suffix, className = "", id, ...rest }: InputProps) {
  const inputCls = [
    "form-input",
    error !== undefined ? "error" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="form-group">
      {label !== undefined && (
        <label className="form-label" htmlFor={id}>
          {label}
        </label>
      )}
      <div className="form-input-wrap">
        <input id={id} className={inputCls} {...rest} />
        {suffix !== undefined && (
          <span className="form-input-icon">{suffix}</span>
        )}
      </div>
      {error !== undefined && (
        <div className="form-error">{error}</div>
      )}
      {hint !== undefined && error === undefined && (
        <div className="form-hint">{hint}</div>
      )}
    </div>
  );
}

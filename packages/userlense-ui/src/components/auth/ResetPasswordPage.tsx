import { useState } from "react";
import type { ReactNode } from "react";
import { useAuth, getErrorMessage } from "@userlense/react";
import { AuthError } from "@userlense/client";
import { Icon } from "../../icons";
import { useToast } from "../Toast/useToast";
import { Alert } from "../shared/Alert";
import { PasswordStrength } from "./PasswordStrength";

const strings = {
  heading: "Set a new password",
  subheading: "Enter your new password below.",
  passwordLabel: "New password",
  passwordPlaceholder: "At least 8 characters",
  confirmLabel: "Confirm new password",
  confirmPlaceholder: "Re-enter your new password",
  submit: "Reset password",
  submitting: "Resetting...",
  successTitle: "Password updated",
  successMsg: "Your password has been changed. You can now sign in.",
  backToLogin: "Back to sign in",
  errPassword: "Password is required.",
  errPasswordMin: "Must be at least 8 characters.",
  errConfirm: "Please confirm your password.",
  errConfirmMatch: "Passwords do not match.",
};

export interface ResetPasswordPageProps {
  /** Plain token from the URL query string (?token=...) */
  token: string;
  /** Called after a successful password reset */
  onSuccess?: () => void;
  /** Navigate to login page */
  onNavigateLogin?: () => void;
  /** Custom logo area */
  logo?: ReactNode;
}

interface FormErrors {
  password?: string;
  confirmPassword?: string;
}

export function ResetPasswordPage({
  token,
  onSuccess,
  onNavigateLogin,
  logo,
}: ResetPasswordPageProps) {
  const { resetPassword } = useAuth();
  const { addToast } = useToast();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [apiError, setApiError] = useState("");

  const confirmMatch = confirm.length > 0 && password === confirm;

  const validate = (): FormErrors => {
    const e: FormErrors = {};
    if (!password) e.password = strings.errPassword;
    else if (password.length < 8) e.password = strings.errPasswordMin;
    if (!confirm) e.confirmPassword = strings.errConfirm;
    else if (password !== confirm) e.confirmPassword = strings.errConfirmMatch;
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    setLoading(true);
    setApiError("");
    try {
      await resetPassword(token, password);
      addToast({ type: "success", title: strings.successTitle, message: strings.successMsg });
      onSuccess?.();
    } catch (err) {
      const code = err instanceof AuthError ? err.code : "UNKNOWN";
      setApiError(getErrorMessage(code));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        {logo !== undefined ? (
          <div className="auth-logo">{logo}</div>
        ) : (
          <div className="auth-logo">
            <div className="auth-logo-mark"><Icon.Userlense /></div>
            <span className="auth-logo-name">Userlense</span>
          </div>
        )}

        <h1 className="auth-heading">{strings.heading}</h1>
        <p className="auth-subheading">{strings.subheading}</p>

        {apiError && <Alert type="error" title="Error" description={apiError} />}

        <div className="form-group">
          <label className="form-label">{strings.passwordLabel}</label>
          <div className="form-input-wrap">
            <input
              className={`form-input${errors.password ? " error" : ""}`}
              type={showPw ? "text" : "password"}
              placeholder={strings.passwordPlaceholder}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              style={{ paddingRight: 36 }}
            />
            <span className="form-input-icon" onClick={() => setShowPw((v) => !v)}>
              {showPw ? <Icon.EyeOff /> : <Icon.Eye />}
            </span>
          </div>
          {errors.password && (
            <div className="form-error"><Icon.X />{errors.password}</div>
          )}
          <PasswordStrength password={password} />
        </div>

        <div className="form-group">
          <label className="form-label">{strings.confirmLabel}</label>
          <div className="form-input-wrap">
            <input
              className={`form-input${errors.confirmPassword ? " error" : confirmMatch ? " success-input" : ""}`}
              type={showConfirm ? "text" : "password"}
              placeholder={strings.confirmPlaceholder}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
              style={{ paddingRight: 60 }}
            />
            <span
              className="form-input-icon"
              style={{ right: 32 }}
              onClick={() => setShowConfirm((v) => !v)}
            >
              {showConfirm ? <Icon.EyeOff /> : <Icon.Eye />}
            </span>
            {confirm.length > 0 && (
              <span
                className="form-input-icon"
                style={{ color: confirmMatch ? "var(--success)" : "var(--error)", cursor: "default" }}
              >
                {confirmMatch ? <Icon.Check /> : <Icon.X />}
              </span>
            )}
          </div>
          {errors.confirmPassword && (
            <div className="form-error"><Icon.X />{errors.confirmPassword}</div>
          )}
        </div>

        <button
          className="btn btn-primary btn-full"
          onClick={() => void handleSubmit()}
          disabled={loading}
          style={{ marginBottom: 16 }}
        >
          {loading ? <><span className="spinner" />{strings.submitting}</> : strings.submit}
        </button>

        {onNavigateLogin !== undefined && (
          <div className="auth-footer">
            <a onClick={onNavigateLogin}>{strings.backToLogin}</a>
          </div>
        )}
      </div>
    </div>
  );
}

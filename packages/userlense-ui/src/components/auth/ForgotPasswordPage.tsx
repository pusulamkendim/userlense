import { useState } from "react";
import type { ReactNode } from "react";
import { useAuth } from "@userlense/react";
import { Icon } from "../../icons";
import { useToast } from "../Toast/useToast";
import { Alert } from "../shared/Alert";

const strings = {
  heading: "Forgot your password?",
  subheading: "Enter your email and we'll send you a reset link.",
  emailLabel: "Email address",
  emailPlaceholder: "you@company.com",
  submit: "Send reset link",
  submitting: "Sending...",
  successTitle: "Check your inbox",
  successMsg: "If an account exists for that email, a reset link has been sent.",
  backToLogin: "Back to sign in",
  errEmail: "Email is required.",
  errEmailInvalid: "Enter a valid email address.",
};

export interface ForgotPasswordPageProps {
  /** Called when "Back to sign in" is clicked */
  onNavigateLogin?: () => void;
  /** Custom logo area */
  logo?: ReactNode;
  /** Page heading */
  title?: string;
  /** Page subheading */
  subtitle?: string;
}

export function ForgotPasswordPage({
  onNavigateLogin,
  logo,
  title = strings.heading,
  subtitle = strings.subheading,
}: ForgotPasswordPageProps) {
  const { requestPasswordReset } = useAuth();
  const { addToast } = useToast();
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const validate = (): boolean => {
    if (!email) { setEmailError(strings.errEmail); return false; }
    if (!/\S+@\S+\.\S+/.test(email)) { setEmailError(strings.errEmailInvalid); return false; }
    setEmailError("");
    return true;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await requestPasswordReset(email);
    } catch {
      // enumeration-safe: always show success to avoid leaking account existence
    } finally {
      setLoading(false);
    }
    setSubmitted(true);
    addToast({ type: "success", title: strings.successTitle, message: strings.successMsg });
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

        <h1 className="auth-heading">{title}</h1>
        <p className="auth-subheading">{subtitle}</p>

        {submitted ? (
          <Alert type="success" title={strings.successTitle} description={strings.successMsg} />
        ) : (
          <>
            <div className="form-group">
              <label className="form-label">{strings.emailLabel}</label>
              <input
                className={`form-input${emailError ? " error" : ""}`}
                type="email"
                placeholder={strings.emailPlaceholder}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") void handleSubmit(); }}
                autoComplete="email"
              />
              {emailError && (
                <div className="form-error"><Icon.X />{emailError}</div>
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
          </>
        )}

        {onNavigateLogin !== undefined && (
          <div className="auth-footer">
            <a onClick={onNavigateLogin}>{strings.backToLogin}</a>
          </div>
        )}
      </div>
    </div>
  );
}

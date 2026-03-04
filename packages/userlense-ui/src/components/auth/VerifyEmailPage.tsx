import { useState } from "react";
import type { ReactNode } from "react";
import { useAuth } from "@userlense/react";
import { Icon } from "../../icons";
import { useToast } from "../Toast/useToast";

const strings = {
  heading: "Check your inbox",
  subheading: (email: string) =>
    `We sent a verification link to ${email}. Click the link to activate your account.`,
  resendBtn: "Resend email",
  resending: "Sending...",
  resentTitle: "Email sent",
  resentMsg: "A new verification link has been sent.",
  backToLogin: "Back to sign in",
};

export interface VerifyEmailPageProps {
  /** Email address the verification was sent to */
  email: string;
  /** Called when "Back to sign in" is clicked */
  onNavigateLogin?: () => void;
  /** Custom logo area */
  logo?: ReactNode;
}

export function VerifyEmailPage({
  email,
  onNavigateLogin,
  logo,
}: VerifyEmailPageProps) {
  const { resendVerification } = useAuth();
  const { addToast } = useToast();
  const [loading, setLoading] = useState(false);

  const handleResend = async () => {
    setLoading(true);
    await resendVerification(email);
    setLoading(false);
    addToast({ type: "success", title: strings.resentTitle, message: strings.resentMsg });
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        {logo !== undefined ? (
          <div className="auth-logo">{logo}</div>
        ) : (
          <div className="auth-logo">
            <Icon.Userlense />
            <span className="auth-brand">userlense</span>
          </div>
        )}

        <div className="auth-email-icon" style={{ textAlign: "center", margin: "1.5rem 0" }}>
          <Icon.Mail />
        </div>

        <h1 className="auth-heading">{strings.heading}</h1>
        <p className="auth-subheading">{strings.subheading(email)}</p>

        <button
          className="auth-submit"
          onClick={handleResend}
          disabled={loading}
          style={{ marginTop: "1.5rem" }}
        >
          {loading ? strings.resending : strings.resendBtn}
        </button>

        {onNavigateLogin !== undefined && (
          <p className="auth-footer-link" style={{ textAlign: "center", marginTop: "1rem" }}>
            <button className="auth-link" onClick={onNavigateLogin}>
              {strings.backToLogin}
            </button>
          </p>
        )}
      </div>
    </div>
  );
}

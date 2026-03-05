import { useState, useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { useAuth, getErrorMessage } from "@userlense/react";
import { Icon } from "../../icons";
import { Alert } from "../shared/Alert";

const strings = {
  heading: "Signing you in",
  subheading: "Completing authentication...",
  errorHeading: "Sign in failed",
  invalidHeading: "Invalid callback",
  invalidDescription: "This page was reached without valid authentication data.",
  backToLogin: "Back to sign in",
  tryAgain: "Try again",
};

export interface OAuthCallbackPageProps {
  /** Exchange code from URL query parameter */
  code?: string | null;
  /** Error code from URL query parameter */
  error?: string | null;
  /** Called after successful authentication */
  onSuccess?: () => void;
  /** Navigate to the login page */
  onNavigateLogin?: () => void;
  /** Custom logo area */
  logo?: ReactNode;
}

export function OAuthCallbackPage({
  code,
  error,
  onSuccess,
  onNavigateLogin,
  logo,
}: OAuthCallbackPageProps) {
  const { exchangeOAuthCode } = useAuth();
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const exchanged = useRef(false);

  useEffect(() => {
    if (error) {
      setErrorMessage(getErrorMessage(error));
      return;
    }

    if (!code || exchanged.current) return;
    exchanged.current = true;

    setLoading(true);
    void exchangeOAuthCode(code)
      .then(() => {
        onSuccess?.();
      })
      .catch((err: unknown) => {
        const code =
          typeof err === "object" && err !== null && "code" in err
            ? String((err as { code: string }).code)
            : "UNKNOWN";
        setErrorMessage(getErrorMessage(code));
      })
      .finally(() => {
        setLoading(false);
      });
  }, [code, error, exchangeOAuthCode, onSuccess]);

  const hasError = errorMessage !== null;
  const isInvalid = !code && !error;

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

        {loading && (
          <>
            <h1 className="auth-heading">{strings.heading}</h1>
            <p className="auth-subheading">{strings.subheading}</p>
            <div style={{ display: "flex", justifyContent: "center", padding: "32px 0" }}>
              <span className="spinner" />
            </div>
          </>
        )}

        {hasError && (
          <>
            <h1 className="auth-heading">{strings.errorHeading}</h1>
            <Alert type="error" title={strings.errorHeading} description={errorMessage} />
            {onNavigateLogin !== undefined && (
              <div className="auth-footer" style={{ marginTop: 16 }}>
                <a onClick={onNavigateLogin}>{strings.backToLogin}</a>
              </div>
            )}
          </>
        )}

        {isInvalid && !hasError && !loading && (
          <>
            <h1 className="auth-heading">{strings.invalidHeading}</h1>
            <p className="auth-subheading">{strings.invalidDescription}</p>
            {onNavigateLogin !== undefined && (
              <div className="auth-footer" style={{ marginTop: 16 }}>
                <a onClick={onNavigateLogin}>{strings.backToLogin}</a>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

import { useState, useEffect } from "react";
import type { ReactNode } from "react";
import { useAuth, getErrorMessage } from "@userlense/react";
import type { OAuthProvider } from "@userlense/client";
import { Icon } from "../../icons";
import { useToast } from "../Toast/useToast";
import { Alert } from "../shared/Alert";

const strings = {
  heading: "Welcome back",
  subheading: "Sign in to your account",
  emailLabel: "Email address",
  emailPlaceholder: "you@company.com",
  passwordLabel: "Password",
  forgotPassword: "Forgot password",
  submit: "Sign in",
  submitting: "Signing in...",
  orDivider: "or",
  googleBtn: "Continue with Google",
  githubBtn: "Continue with GitHub",
  noAccount: "Don't have an account?",
  registerLink: "Sign up",
  successTitle: "Signed in",
  successMsg: "Redirecting to your dashboard.",
  forgotMsg: "A reset link has been sent to your email.",
  oauthMsg: "Starting OAuth flow...",
  errEmail: "Email is required.",
  errEmailInvalid: "Enter a valid email address.",
  errPassword: "Password is required.",
};

export interface LoginPageNotice {
  type: "info" | "success" | "warning" | "error";
  title: string;
  description: string;
}

export interface LoginPageProps {
  /** Called after successful authentication */
  onSuccess?: () => void;
  /** Navigate to the register page */
  onNavigateRegister?: () => void;
  /** Called when "Forgot password" is clicked. Default: shows a toast. */
  onForgotPassword?: () => void;
  /** Called when a social provider button is clicked */
  onSocialLogin?: (provider: OAuthProvider) => void;
  /** Show or hide the social login buttons. Default: true */
  showSocial?: boolean;
  /** Which social providers to display. Default: ["google", "github"] */
  socialProviders?: OAuthProvider[];
  /** Custom logo area. Default: Userlense icon + name */
  logo?: ReactNode;
  /** Page heading. Default: "Welcome back" */
  title?: string;
  /** Page subheading. Default: "Sign in to your account" */
  subtitle?: string;
  /** Optional informational alert shown above the form (e.g. after registration) */
  notice?: LoginPageNotice;
}

interface FormErrors {
  email?: string;
  password?: string;
}

const providerIcons: Record<string, ReactNode> = {
  google: <Icon.Google />,
  github: <Icon.GitHub />,
};

const providerLabels: Record<string, string> = {
  google: strings.googleBtn,
  github: strings.githubBtn,
};

export function LoginPage({
  onSuccess,
  onNavigateRegister,
  onForgotPassword,
  onSocialLogin,
  showSocial = true,
  socialProviders = ["google", "github"],
  logo,
  title = strings.heading,
  subtitle = strings.subheading,
  notice,
}: LoginPageProps) {
  const { addToast } = useToast();
  const { login, error, isAuthenticated } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (isAuthenticated) {
      addToast({ type: "success", title: strings.successTitle, message: strings.successMsg });
      onSuccess?.();
    }
  }, [isAuthenticated]);

  const validate = (): FormErrors => {
    const e: FormErrors = {};
    if (!form.email) e.email = strings.errEmail;
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = strings.errEmailInvalid;
    if (!form.password) e.password = strings.errPassword;
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    setLoading(true);
    await login(form.email, form.password);
    setLoading(false);
  };

  const handleForgotPassword = () => {
    if (onForgotPassword !== undefined) {
      onForgotPassword();
    } else {
      addToast({ type: "info", title: "Password reset", message: strings.forgotMsg });
    }
  };

  const handleSocialLogin = (provider: OAuthProvider) => {
    if (onSocialLogin !== undefined) {
      onSocialLogin(provider);
    } else {
      addToast({ type: "info", title: providerLabels[provider] ?? provider, message: strings.oauthMsg });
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
        <h1 className="auth-heading">{title}</h1>
        <p className="auth-subheading">{subtitle}</p>

        {notice !== undefined && (
          <Alert type={notice.type} title={notice.title} description={notice.description} />
        )}

        {error !== null && (
          <Alert
            type="error"
            title="Sign in failed"
            description={getErrorMessage(error.code)}
          />
        )}

        <div className="form-group">
          <label className="form-label">{strings.emailLabel}</label>
          <input
            className={`form-input ${errors.email !== undefined ? "error" : ""}`}
            type="email"
            placeholder={strings.emailPlaceholder}
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          {errors.email !== undefined && (
            <div className="form-error"><Icon.X />{errors.email}</div>
          )}
        </div>

        <div className="form-group">
          <div className="form-actions">
            <label className="form-label" style={{ marginBottom: 0 }}>{strings.passwordLabel}</label>
            <span className="forgot-link" onClick={handleForgotPassword}>
              {strings.forgotPassword}
            </span>
          </div>
          <div className="form-input-wrap">
            <input
              className={`form-input ${errors.password !== undefined ? "error" : ""}`}
              type={showPw ? "text" : "password"}
              placeholder="........"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              style={{ paddingRight: 36 }}
            />
            <span className="form-input-icon" onClick={() => setShowPw(!showPw)}>
              {showPw ? <Icon.EyeOff /> : <Icon.Eye />}
            </span>
          </div>
          {errors.password !== undefined && (
            <div className="form-error"><Icon.X />{errors.password}</div>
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

        {showSocial && socialProviders.length > 0 && (
          <>
            <div className="auth-divider"><span>{strings.orDivider}</span></div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 4 }}>
              {socialProviders.map((provider) => (
                <button
                  key={provider}
                  className="btn btn-secondary btn-full btn-social"
                  onClick={() => handleSocialLogin(provider)}
                >
                  {providerIcons[provider]} {providerLabels[provider] ?? `Continue with ${provider}`}
                </button>
              ))}
            </div>
          </>
        )}

        {onNavigateRegister !== undefined && (
          <div className="auth-footer">
            {strings.noAccount}{" "}
            <a onClick={onNavigateRegister}>{strings.registerLink}</a>
          </div>
        )}
      </div>
    </div>
  );
}

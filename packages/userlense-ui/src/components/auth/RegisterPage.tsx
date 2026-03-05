import { useState } from "react";
import type { ReactNode } from "react";
import { useAuth, getErrorMessage } from "@userlense/react";
import type { OAuthProvider } from "@userlense/client";
import { Icon } from "../../icons";
import { useToast } from "../Toast/useToast";
import { Alert } from "../shared/Alert";
import { PasswordStrength } from "./PasswordStrength";

const strings = {
  heading: "Create an account",
  subheading: "Start for free, no credit card required",
  firstNameLabel: "First name",
  firstNamePlaceholder: "John",
  lastNameLabel: "Last name",
  lastNamePlaceholder: "Doe",
  emailLabel: "Email address",
  emailPlaceholder: "you@company.com",
  passwordLabel: "Password",
  passwordPlaceholder: "At least 8 characters",
  confirmLabel: "Confirm Password",
  confirmPlaceholder: "Re-enter your password",
  agreeText: "I agree to the",
  termsLink: "Terms of Service",
  privacyLink: "Privacy Policy",
  agreeConnector: "and",
  submit: "Create account",
  submitting: "Creating account...",
  orDivider: "or",
  googleBtn: "Sign up with Google",
  githubBtn: "Sign up with GitHub",
  hasAccount: "Already have an account?",
  loginLink: "Sign in",
  successTitle: "Check your inbox",
  successMsg: "We sent a verification link to your email address.",
  oauthMsg: "Starting OAuth flow...",
  errFirstName: "First name is required.",
  errLastName: "Last name is required.",
  errEmail: "Email is required.",
  errEmailInvalid: "Enter a valid email address.",
  errPassword: "Password is required.",
  errPasswordMin: "Must be at least 8 characters.",
  errConfirm: "Password confirmation is required.",
  errConfirmMatch: "Passwords do not match.",
  errAgree: "You must accept the terms.",
};

export interface RegisterPageProps {
  /** Called after successful registration */
  onSuccess?: () => void;
  /** Navigate to the login page */
  onNavigateLogin?: () => void;
  /** Called when a social provider button is clicked */
  onSocialLogin?: (provider: OAuthProvider) => void;
  /** Show or hide the social login buttons. Default: true */
  showSocial?: boolean;
  /** Which social providers to display. Default: ["google", "github"] */
  socialProviders?: OAuthProvider[];
  /** Custom logo area. Default: Userlense icon + name */
  logo?: ReactNode;
  /** Page heading. Default: "Create an account" */
  title?: string;
  /** Page subheading. Default: "Start for free, no credit card required" */
  subtitle?: string;
  /** Show first/last name fields. Default: true */
  showNameFields?: boolean;
  /** URL for the Terms of Service link */
  termsUrl?: string;
  /** URL for the Privacy Policy link */
  privacyUrl?: string;
}

interface FormErrors {
  firstName?: string;
  lastName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  agree?: string;
}

const providerIcons: Record<string, ReactNode> = {
  google: <Icon.Google />,
  github: <Icon.GitHub />,
};

const providerLabels: Record<string, string> = {
  google: strings.googleBtn,
  github: strings.githubBtn,
};

export function RegisterPage({
  onSuccess,
  onNavigateLogin,
  onSocialLogin,
  showSocial = true,
  socialProviders = ["google", "github"],
  logo,
  title = strings.heading,
  subtitle = strings.subheading,
  showNameFields = true,
  termsUrl,
  privacyUrl,
}: RegisterPageProps) {
  const { addToast } = useToast();
  const { register, error } = useAuth();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    agree: false,
  });
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});


  const confirmMatch =
    form.confirmPassword.length > 0 && form.password === form.confirmPassword;

  const validate = (): FormErrors => {
    const e: FormErrors = {};
    if (showNameFields) {
      if (!form.firstName.trim()) e.firstName = strings.errFirstName;
      if (!form.lastName.trim()) e.lastName = strings.errLastName;
    }
    if (!form.email) e.email = strings.errEmail;
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = strings.errEmailInvalid;
    if (!form.password) e.password = strings.errPassword;
    else if (form.password.length < 8) e.password = strings.errPasswordMin;
    if (!form.confirmPassword) e.confirmPassword = strings.errConfirm;
    else if (form.password !== form.confirmPassword)
      e.confirmPassword = strings.errConfirmMatch;
    if (!form.agree) e.agree = strings.errAgree;
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    setLoading(true);
    try {
      // TODO: pass firstName + lastName when backend register supports name fields
      await register(form.email, form.password);
      // register() now returns void — no session issued; verification email sent
      addToast({ type: "success", title: strings.successTitle, message: strings.successMsg });
      onSuccess?.();
    } catch {
      // error already set in AuthProvider state — Alert will render it
    } finally {
      setLoading(false);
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

        {error !== null && (
          <Alert
            type="error"
            title="Registration failed"
            description={getErrorMessage(error.code)}
          />
        )}

        {showNameFields && (
          <>
            <div className="form-row">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">{strings.firstNameLabel}</label>
                <input
                  className={`form-input ${errors.firstName !== undefined ? "error" : ""}`}
                  placeholder={strings.firstNamePlaceholder}
                  value={form.firstName}
                  onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                />
                {errors.firstName !== undefined && (
                  <div className="form-error"><Icon.X />{errors.firstName}</div>
                )}
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">{strings.lastNameLabel}</label>
                <input
                  className={`form-input ${errors.lastName !== undefined ? "error" : ""}`}
                  placeholder={strings.lastNamePlaceholder}
                  value={form.lastName}
                  onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                />
                {errors.lastName !== undefined && (
                  <div className="form-error"><Icon.X />{errors.lastName}</div>
                )}
              </div>
            </div>
            <div style={{ marginTop: 16 }} />
          </>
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
          <label className="form-label">{strings.passwordLabel}</label>
          <div className="form-input-wrap">
            <input
              className={`form-input ${errors.password !== undefined ? "error" : ""}`}
              type={showPw ? "text" : "password"}
              placeholder={strings.passwordPlaceholder}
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
          <PasswordStrength password={form.password} />
        </div>

        <div className="form-group">
          <label className="form-label">{strings.confirmLabel}</label>
          <div className="form-input-wrap">
            <input
              className={`form-input ${
                errors.confirmPassword !== undefined
                  ? "error"
                  : confirmMatch
                  ? "success-input"
                  : ""
              }`}
              type={showConfirm ? "text" : "password"}
              placeholder={strings.confirmPlaceholder}
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              style={{ paddingRight: 60 }}
            />
            <span
              className="form-input-icon"
              style={{ right: 32 }}
              onClick={() => setShowConfirm(!showConfirm)}
            >
              {showConfirm ? <Icon.EyeOff /> : <Icon.Eye />}
            </span>
            {form.confirmPassword.length > 0 && (
              <span
                className="form-input-icon"
                style={{
                  color: confirmMatch ? "var(--success)" : "var(--error)",
                  cursor: "default",
                }}
              >
                {confirmMatch ? <Icon.Check /> : <Icon.X />}
              </span>
            )}
          </div>
          {errors.confirmPassword !== undefined && (
            <div className="form-error"><Icon.X />{errors.confirmPassword}</div>
          )}
        </div>

        <div className="form-group">
          <div className="form-check">
            <input
              type="checkbox"
              id="agree"
              checked={form.agree}
              onChange={(e) => setForm({ ...form, agree: e.target.checked })}
            />
            <label htmlFor="agree">
              {strings.agreeText}{" "}
              <a
                href={termsUrl ?? "#"}
                onClick={termsUrl === undefined ? (e) => e.preventDefault() : undefined}
                target={termsUrl !== undefined ? "_blank" : undefined}
                rel={termsUrl !== undefined ? "noopener noreferrer" : undefined}
              >
                {strings.termsLink}
              </a>{" "}
              {strings.agreeConnector}{" "}
              <a
                href={privacyUrl ?? "#"}
                onClick={privacyUrl === undefined ? (e) => e.preventDefault() : undefined}
                target={privacyUrl !== undefined ? "_blank" : undefined}
                rel={privacyUrl !== undefined ? "noopener noreferrer" : undefined}
              >
                {strings.privacyLink}
              </a>
            </label>
          </div>
          {errors.agree !== undefined && (
            <div className="form-error" style={{ marginTop: 4 }}>
              <Icon.X />{errors.agree}
            </div>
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
                  {providerIcons[provider]} {providerLabels[provider] ?? `Sign up with ${provider}`}
                </button>
              ))}
            </div>
          </>
        )}

        {onNavigateLogin !== undefined && (
          <div className="auth-footer">
            {strings.hasAccount}{" "}
            <a onClick={onNavigateLogin}>{strings.loginLink}</a>
          </div>
        )}
      </div>
    </div>
  );
}

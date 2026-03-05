const errorMessages: Record<string, string> = {
  INVALID_CREDENTIALS: "Invalid email or password",
  EMAIL_EXISTS: "This email is already registered",
  LIMIT_EXCEEDED: "You have reached your usage limit",
  WEAK_PASSWORD: "Password must be at least 8 characters",
  NETWORK_ERROR: "Network error, please try again",
  SESSION_EXPIRED: "Your session has expired, please log in again",
  PERMISSION_DENIED: "You do not have permission for this action",
  UNAUTHORIZED: "You are not authorized",
  EMAIL_NOT_VERIFIED: "Please verify your email address before signing in.",
  INVALID_TOKEN: "This link is invalid or has already been used.",
  TOKEN_EXPIRED: "This link has expired. Please request a new one.",
  TOKEN_REUSE_DETECTED: "A security issue was detected with your session. Please log in again.",
  OAUTH_STATE_INVALID: "OAuth login failed. Please try again.",
  OAUTH_EXCHANGE_CODE_INVALID: "OAuth login link has expired. Please try again.",
  OAUTH_PROVIDER_NOT_SUPPORTED: "This login provider is not supported.",
  OAUTH_EMAIL_NOT_VERIFIED: "Your email is not verified with this provider. Please verify your email first.",
  OAUTH_EMAIL_NOT_PROVIDED: "No email was provided by this provider. Please check your account settings.",
  OAUTH_CODE_EXCHANGE_FAILED: "Failed to complete login with this provider. Please try again.",
  OAUTH_PROFILE_FETCH_FAILED: "Failed to get your profile from the provider. Please try again.",
  OAUTH_REDIRECT_URI_NOT_ALLOWED: "OAuth configuration error. Please contact support.",
  ACCOUNT_NOT_VERIFIED: "Please verify your email address before signing in.",
  OAUTH_PROVIDER_ERROR: "Login was cancelled or denied by the provider.",
  UNKNOWN: "An unexpected error occurred",
};

export function getErrorMessage(code: string): string {
  return errorMessages[code] ?? errorMessages["UNKNOWN"]!;
}

const errorMessages: Record<string, string> = {
  INVALID_CREDENTIALS: "Invalid email or password",
  EMAIL_EXISTS: "This email is already registered",
  LIMIT_EXCEEDED: "You have reached your usage limit",
  WEAK_PASSWORD: "Password must be at least 8 characters",
  NETWORK_ERROR: "Network error, please try again",
  SESSION_EXPIRED: "Your session has expired, please log in again",
  PERMISSION_DENIED: "You do not have permission for this action",
  UNAUTHORIZED: "You are not authorized",
  UNKNOWN: "An unexpected error occurred",
};

export function getErrorMessage(code: string): string {
  return errorMessages[code] ?? errorMessages["UNKNOWN"]!;
}

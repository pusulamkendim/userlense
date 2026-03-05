import type { TokenStorage } from "../storage/interface";
import type { components } from "../generated/api-types";

// API response shapes derived from the OpenAPI spec (single source of truth)
export type ApiUserResponse = components["schemas"]["UserResponse"];
export type ApiAuthResponse = components["schemas"]["AuthResponse"];
export type ApiTokenResponse = components["schemas"]["TokenResponse"];

// OAuth
export type OAuthProvider = "google" | "github" | (string & {});

// Config
export interface UserlenseConfig {
  baseUrl: string;
  /** Auth service path prefix. Defaults to "/api/v1/auth". */
  authPath?: string;
  storage?: TokenStorage;
}

// Domain
export interface User {
  id: string;
  email: string;
  role: "user" | "admin";
  is_verified: boolean;
  plan: string;
  permissions: string[];
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  isLoading: boolean;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  expires_in: number; // saniye cinsinden
}

// Events
export type AuthEvent =
  | "login"
  | "logout"
  | "token_refreshed"
  | "token_refresh_failed"
  | "permission_denied"
  | "session_expired"
  | "limit_exceeded"
  | "registration_pending_verification"
  | "email_verified"
  | "password_reset_complete"
  | "oauth_login_started"
  | "oauth_login_completed"
  | "oauth_login_failed";

export interface AuthEventPayload {
  reason?: string;
  permission?: string;
  reset_at?: string;
  path?: string;
  method?: string;
  provider?: string;
}

export type AuthEventHandler = (payload?: AuthEventPayload) => void;

// Errors
export class AuthError extends Error {
  code: string;
  details?: Record<string, unknown>;

  constructor(message: string, code: string, details?: Record<string, unknown>) {
    super(message);
    this.name = "AuthError";
    this.code = code;
    if (details !== undefined) {
      this.details = details;
    }
  }
}

export class NetworkError extends AuthError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, "NETWORK_ERROR", details);
    this.name = "NetworkError";
  }
}

export class PermissionError extends AuthError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, "PERMISSION_DENIED", details);
    this.name = "PermissionError";
  }
}

export class LimitError extends AuthError {
  reset_at?: string;

  constructor(message: string, reset_at?: string, details?: Record<string, unknown>) {
    super(message, "LIMIT_EXCEEDED", details);
    this.name = "LimitError";
    if (reset_at !== undefined) {
      this.reset_at = reset_at;
    }
  }
}

export class SessionExpiredError extends AuthError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, "SESSION_EXPIRED", details);
    this.name = "SessionExpiredError";
  }
}

export class UnauthorizedError extends AuthError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, "UNAUTHORIZED", details);
    this.name = "UnauthorizedError";
  }
}

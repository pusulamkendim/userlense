import { createContext } from "react";
import type { User, AuthError, UserlenseClient, OAuthProvider } from "@userlense/client";

export interface AuthContextValue {
  client: UserlenseClient;
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: AuthError | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  can: (permission: string) => boolean;
  refreshUser: () => Promise<void>;
  verifyEmail: (token: string) => Promise<void>;
  resendVerification: (email: string) => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  resetPassword: (token: string, newPassword: string) => Promise<void>;
  getOAuthUrl: (provider: OAuthProvider, redirectUri: string) => string;
  exchangeOAuthCode: (code: string) => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

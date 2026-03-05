import { EventEmitter } from "./event-emitter";
import { TokenManager } from "./token-manager";
import type {
  AuthEvent,
  AuthEventHandler,
  AuthState,
  AuthTokens,
  AuthEventPayload,
  OAuthProvider,
  User,
  UserlenseConfig,
} from "./types";
import { HttpWrapper } from "../http/wrapper";
import { LocalStorageAdapter } from "../storage/local-storage";

interface RawBackendUser {
  id: string;
  email: string;
  role: "user" | "admin";
  is_verified: boolean;
  plan: string;
  permissions: string[];
}

interface BackendAuthResponse {
  user: RawBackendUser;
  tokens: {
    access_token: string;
    refresh_token: string;
    token_type: string;
    expires_in: number;
  };
}

export class UserlenseClient {
  private currentUser: User | null = null;
  private readonly eventEmitter: EventEmitter;
  private readonly tokenManager: TokenManager;
  private readonly http: HttpWrapper;
  private readonly managedAdapter: LocalStorageAdapter | undefined;
  private readonly authPath: string;

  constructor(config: UserlenseConfig) {
    this.authPath = config.authPath ?? "/api/v1/auth";
    const emitter = new EventEmitter();
    this.eventEmitter = emitter;

    let managedAdapter: LocalStorageAdapter | undefined = undefined;
    const storage = config.storage ?? (() => {
      const adapter = new LocalStorageAdapter({
        onExternalLogout: () => {
          this.currentUser = null;
          emitter.emit("logout", { reason: "other_tab" } satisfies AuthEventPayload);
        },
        onExternalLogin: () => {
          void this.getUser().catch(() => {});
        },
      });
      managedAdapter = adapter;
      return adapter;
    })();

    this.managedAdapter = managedAdapter;
    this.tokenManager = new TokenManager(storage, () => this.doRefresh());
    this.http = new HttpWrapper(
      config.baseUrl,
      () => this.tokenManager.getAccessToken(),
      () => this.tokenManager.ensureValidToken(),
      emitter,
    );
  }

  async register(email: string, password: string): Promise<void> {
    await this.http.request<unknown>({
      method: "POST",
      path: `${this.authPath}/register`,
      body: { email, password },
      skipAuth: true,
    });
    this.eventEmitter.emit("registration_pending_verification");
  }

  async verifyEmail(token: string): Promise<void> {
    await this.http.request<unknown>({
      method: "POST",
      path: `${this.authPath}/verify-email`,
      body: { token },
      skipAuth: true,
    });
    this.eventEmitter.emit("email_verified");
  }

  async resendVerification(email: string): Promise<void> {
    await this.http.request<unknown>({
      method: "POST",
      path: `${this.authPath}/resend-verification`,
      body: { email },
      skipAuth: true,
    });
  }

  async requestPasswordReset(email: string): Promise<void> {
    await this.http.request<unknown>({
      method: "POST",
      path: `${this.authPath}/request-password-reset`,
      body: { email },
      skipAuth: true,
    });
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    await this.http.request<unknown>({
      method: "POST",
      path: `${this.authPath}/reset-password`,
      body: { token, new_password: newPassword },
      skipAuth: true,
    });
    this.eventEmitter.emit("password_reset_complete");
  }

  getOAuthUrl(provider: OAuthProvider, redirectUri: string): string {
    this.eventEmitter.emit("oauth_login_started", { provider });
    return `${this.http.baseUrl}${this.authPath}/oauth/${provider}/authorize?redirect_uri=${encodeURIComponent(redirectUri)}`;
  }

  async exchangeOAuthCode(code: string): Promise<User> {
    try {
      const data = await this.http.request<BackendAuthResponse>({
        method: "POST",
        path: `${this.authPath}/oauth/exchange`,
        body: { code },
        skipAuth: true,
      });
      const user = this.handleAuthResponse(data);
      this.eventEmitter.emit("oauth_login_completed");
      return user;
    } catch (err) {
      this.eventEmitter.emit("oauth_login_failed", {
        reason: err instanceof Error ? err.message : String(err),
      });
      throw err;
    }
  }

  async login(email: string, password: string): Promise<User> {
    const data = await this.http.request<BackendAuthResponse>({
      method: "POST",
      path: `${this.authPath}/login`,
      body: { email, password },
      skipAuth: true,
    });
    return this.handleAuthResponse(data);
  }

  async logout(): Promise<void> {
    try {
      await this.http.request<unknown>({
        method: "POST",
        path: `${this.authPath}/logout`,
      });
    } finally {
      this.tokenManager.clearTokens();
      this.currentUser = null;
      this.eventEmitter.emit("logout");
    }
  }

  async refresh(): Promise<void> {
    await this.tokenManager.ensureValidToken();
  }

  async getUser(): Promise<User> {
    const user = await this.http.request<User>({
      method: "GET",
      path: `${this.authPath}/me`,
    });
    this.currentUser = user;
    return user;
  }

  can(permission: string): boolean {
    try {
      const token = this.tokenManager.getAccessToken();
      if (token === null) return false;
      const parts = token.split(".");
      if (parts.length !== 3) return false;
      const raw = parts[1]!.replace(/-/g, "+").replace(/_/g, "/").replace(/=/g, "");
      const padded = raw.padEnd(raw.length + (4 - (raw.length % 4)) % 4, "=");
      const payload = JSON.parse(atob(padded)) as Record<string, unknown>;
      const perms = payload["permissions"];
      return Array.isArray(perms) && perms.includes(permission);
    } catch {
      return false;
    }
  }

  on(event: AuthEvent, handler: AuthEventHandler): void {
    this.eventEmitter.on(event, handler);
  }

  off(event: AuthEvent, handler: AuthEventHandler): void {
    this.eventEmitter.off(event, handler);
  }

  hasStoredSession(): boolean {
    return this.tokenManager.getAccessToken() !== null;
  }

  getState(): AuthState {
    return {
      isAuthenticated: this.currentUser !== null,
      user: this.currentUser,
      isLoading: false,
    };
  }

  destroy(): void {
    this.tokenManager.clearTokens();
    this.managedAdapter?.destroy();
  }

  private mapUser(raw: RawBackendUser): User {
    return {
      id: raw.id,
      email: raw.email,
      role: raw.role,
      is_verified: raw.is_verified,
      plan: raw.plan,
      permissions: raw.permissions,
    };
  }

  private handleAuthResponse(data: BackendAuthResponse): User {
    this.tokenManager.setTokens(data.tokens);
    const user = this.mapUser(data.user);
    this.currentUser = user;
    this.eventEmitter.emit("login");
    return user;
  }

  private async doRefresh(): Promise<AuthTokens> {
    const tokens = await this.http.request<AuthTokens>({
      method: "POST",
      path: `${this.authPath}/refresh`,
      body: { refresh_token: this.tokenManager.getRefreshToken() },
      skipAuth: true,
    });
    this.eventEmitter.emit("token_refreshed");
    return tokens;
  }
}

export function createUserlenseClient(config: UserlenseConfig): UserlenseClient {
  return new UserlenseClient(config);
}

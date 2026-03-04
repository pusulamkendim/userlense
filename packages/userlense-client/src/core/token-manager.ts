import type { TokenStorage } from "../storage/interface";
import type { AuthTokens } from "./types";

export class TokenManager {
  private refreshPromise: Promise<void> | null = null;
  private refreshTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private readonly storage: TokenStorage,
    private readonly onRefresh: () => Promise<AuthTokens>,
  ) {}

  getAccessToken(): string | null {
    return this.storage.getAccessToken();
  }

  getRefreshToken(): string | null {
    return this.storage.getRefreshToken();
  }

  setTokens(tokens: AuthTokens): void {
    this.storage.setAccessToken(tokens.access_token);
    this.storage.setRefreshToken(tokens.refresh_token);
    this.storage.setExpiresAt(Date.now() + tokens.expires_in * 1000);
    this.scheduleRefresh();
  }

  clearTokens(): void {
    this.storage.clear();
    if (this.refreshTimer !== null) {
      clearTimeout(this.refreshTimer);
      this.refreshTimer = null;
    }
  }

  isExpired(): boolean {
    const expiresAt = this.storage.getExpiresAt();
    if (expiresAt === null) return true;
    return Date.now() >= expiresAt - 30_000;
  }

  async ensureValidToken(): Promise<void> {
    if (!this.isExpired()) return;

    if (this.refreshPromise === null) {
      this.refreshPromise = this.doRefresh().finally(() => {
        this.refreshPromise = null;
      });
    }

    return this.refreshPromise;
  }

  private async doRefresh(): Promise<void> {
    const tokens = await this.onRefresh();
    this.setTokens(tokens);
  }

  private scheduleRefresh(): void {
    const expiresAt = this.storage.getExpiresAt();
    if (expiresAt === null) return;

    const delay = expiresAt - Date.now() - 30_000;

    if (this.refreshTimer !== null) {
      clearTimeout(this.refreshTimer);
      this.refreshTimer = null;
    }

    if (delay > 0) {
      this.refreshTimer = setTimeout(() => {
        void this.ensureValidToken();
      }, delay);
    }
  }
}

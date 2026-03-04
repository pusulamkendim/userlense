import type { TokenStorage } from "./interface";

const ACCESS_TOKEN = "access_token";
const REFRESH_TOKEN = "refresh_token";
const EXPIRES_AT = "expires_at";

export class MemoryAdapter implements TokenStorage {
  private store = new Map<string, string>();

  getAccessToken(): string | null {
    return this.store.get(ACCESS_TOKEN) ?? null;
  }

  setAccessToken(token: string): void {
    this.store.set(ACCESS_TOKEN, token);
  }

  removeAccessToken(): void {
    this.store.delete(ACCESS_TOKEN);
  }

  getRefreshToken(): string | null {
    return this.store.get(REFRESH_TOKEN) ?? null;
  }

  setRefreshToken(token: string): void {
    this.store.set(REFRESH_TOKEN, token);
  }

  removeRefreshToken(): void {
    this.store.delete(REFRESH_TOKEN);
  }

  getExpiresAt(): number | null {
    const val = this.store.get(EXPIRES_AT);
    if (val === undefined) return null;
    const parsed = parseInt(val, 10);
    return isNaN(parsed) ? null : parsed;
  }

  setExpiresAt(ts: number): void {
    this.store.set(EXPIRES_AT, String(ts));
  }

  removeExpiresAt(): void {
    this.store.delete(EXPIRES_AT);
  }

  clear(): void {
    this.store.clear();
  }
}

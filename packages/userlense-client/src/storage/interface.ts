export interface TokenStorage {
  getAccessToken(): string | null;
  setAccessToken(token: string): void;
  removeAccessToken(): void;

  getRefreshToken(): string | null;
  setRefreshToken(token: string): void;
  removeRefreshToken(): void;

  getExpiresAt(): number | null;
  setExpiresAt(ts: number): void;
  removeExpiresAt(): void;

  clear(): void;
}

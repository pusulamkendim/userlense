import type { TokenStorage } from "./interface";

const PREFIX = "ulk:";
const ACCESS_TOKEN = PREFIX + "access_token";
const REFRESH_TOKEN = PREFIX + "refresh_token";
const EXPIRES_AT = PREFIX + "expires_at";

export interface LocalStorageAdapterCallbacks {
  onExternalLogout?: () => void;
  onExternalLogin?: () => void;
}

export class LocalStorageAdapter implements TokenStorage {
  private readonly onExternalLogout: (() => void) | undefined;
  private readonly onExternalLogin: (() => void) | undefined;
  private readonly storageHandler: (event: StorageEvent) => void;

  constructor(callbacks?: LocalStorageAdapterCallbacks) {
    this.onExternalLogout = callbacks?.onExternalLogout;
    this.onExternalLogin = callbacks?.onExternalLogin;
    this.storageHandler = this.onStorageEvent.bind(this);
    if (typeof window !== "undefined") {
      window.addEventListener("storage", this.storageHandler);
    }
  }

  private get available(): boolean {
    return typeof window !== "undefined";
  }

  private onStorageEvent(event: StorageEvent): void {
    if (event.key !== ACCESS_TOKEN) return;
    if (event.newValue === null) {
      this.onExternalLogout?.();
    } else {
      this.onExternalLogin?.();
    }
  }

  destroy(): void {
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", this.storageHandler);
    }
  }

  private getItem(key: string): string | null {
    if (!this.available) return null;
    return window.localStorage.getItem(key);
  }

  private setItem(key: string, value: string): void {
    if (!this.available) return;
    try {
      window.localStorage.setItem(key, value);
    } catch {
      console.warn(`[userlense] localStorage.setItem failed for key "${key}"`);
    }
  }

  private removeItem(key: string): void {
    if (!this.available) return;
    window.localStorage.removeItem(key);
  }

  getAccessToken(): string | null {
    return this.getItem(ACCESS_TOKEN);
  }

  setAccessToken(token: string): void {
    this.setItem(ACCESS_TOKEN, token);
  }

  removeAccessToken(): void {
    this.removeItem(ACCESS_TOKEN);
  }

  getRefreshToken(): string | null {
    return this.getItem(REFRESH_TOKEN);
  }

  setRefreshToken(token: string): void {
    this.setItem(REFRESH_TOKEN, token);
  }

  removeRefreshToken(): void {
    this.removeItem(REFRESH_TOKEN);
  }

  getExpiresAt(): number | null {
    const val = this.getItem(EXPIRES_AT);
    if (val === null) return null;
    const parsed = parseInt(val, 10);
    return isNaN(parsed) ? null : parsed;
  }

  setExpiresAt(ts: number): void {
    this.setItem(EXPIRES_AT, String(ts));
  }

  removeExpiresAt(): void {
    this.removeItem(EXPIRES_AT);
  }

  clear(): void {
    this.removeItem(ACCESS_TOKEN);
    this.removeItem(REFRESH_TOKEN);
    this.removeItem(EXPIRES_AT);
  }
}

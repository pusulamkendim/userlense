import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { TokenManager } from "../src/core/token-manager";
import { MemoryAdapter } from "../src/storage/memory";
import type { AuthTokens } from "../src/core/types";

function makeTokens(expiresIn = 3600): AuthTokens {
  return {
    access_token: "access-tok",
    refresh_token: "refresh-tok",
    expires_in: expiresIn,
  };
}

describe("TokenManager", () => {
  let storage: MemoryAdapter;
  let onRefresh: ReturnType<typeof vi.fn<[], Promise<AuthTokens>>>;
  let manager: TokenManager;

  beforeEach(() => {
    storage = new MemoryAdapter();
    onRefresh = vi.fn<[], Promise<AuthTokens>>().mockResolvedValue(makeTokens());
    manager = new TokenManager(storage, onRefresh);
  });

  afterEach(() => {
    manager.clearTokens(); // pending timer'ları iptal et
  });

  it("setTokens() — access_token storage'a kaydedilir", () => {
    manager.setTokens(makeTokens());
    expect(storage.getAccessToken()).toBe("access-tok");
  });

  it("setTokens() — refresh_token storage'a kaydedilir", () => {
    manager.setTokens(makeTokens());
    expect(storage.getRefreshToken()).toBe("refresh-tok");
  });

  it("setTokens() — expiresAt doğru hesaplanır (Date.now + expires_in*1000 yaklaşık)", () => {
    const before = Date.now();
    manager.setTokens(makeTokens(3600));
    const after = Date.now();
    const expiresAt = storage.getExpiresAt()!;
    expect(expiresAt).toBeGreaterThanOrEqual(before + 3600 * 1000);
    expect(expiresAt).toBeLessThanOrEqual(after + 3600 * 1000);
  });

  it("clearTokens() — storage.clear() çağrılır", () => {
    manager.setTokens(makeTokens());
    manager.clearTokens();
    expect(storage.getAccessToken()).toBeNull();
    expect(storage.getRefreshToken()).toBeNull();
    expect(storage.getExpiresAt()).toBeNull();
  });

  it("isExpired() — geçerli token (1 saat sonra dolacak) → false", () => {
    storage.setExpiresAt(Date.now() + 3600 * 1000);
    expect(manager.isExpired()).toBe(false);
  });

  it("isExpired() — süresi dolmuş token (1 saat önce) → true", () => {
    storage.setExpiresAt(Date.now() - 3600 * 1000);
    expect(manager.isExpired()).toBe(true);
  });

  it("isExpired() — 20 saniye içinde dolacak token → true (30 sn eşiği)", () => {
    storage.setExpiresAt(Date.now() + 20 * 1000);
    expect(manager.isExpired()).toBe(true);
  });

  it("ensureValidToken() — token geçerliyse onRefresh çağrılmaz", async () => {
    storage.setExpiresAt(Date.now() + 3600 * 1000);
    await manager.ensureValidToken();
    expect(onRefresh).not.toHaveBeenCalled();
  });

  it("ensureValidToken() — token expiredsa onRefresh çağrılır", async () => {
    storage.setExpiresAt(Date.now() - 10_000);
    await manager.ensureValidToken();
    expect(onRefresh).toHaveBeenCalledTimes(1);
  });

  it("ensureValidToken() 5 kez paralel çağrılırsa onRefresh sadece 1 kez çağrılır", async () => {
    storage.setExpiresAt(Date.now() - 10_000);
    await Promise.all([
      manager.ensureValidToken(),
      manager.ensureValidToken(),
      manager.ensureValidToken(),
      manager.ensureValidToken(),
      manager.ensureValidToken(),
    ]);
    expect(onRefresh).toHaveBeenCalledTimes(1);
  });

  it("onRefresh hata fırlatırsa ensureValidToken() hatayı dışarı atar", async () => {
    onRefresh.mockRejectedValue(new Error("refresh failed"));
    storage.setExpiresAt(Date.now() - 10_000);
    await expect(manager.ensureValidToken()).rejects.toThrow("refresh failed");
  });
});

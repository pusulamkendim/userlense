import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { LocalStorageAdapter } from "../../src/storage/local-storage";

// Node.js 22+ ships a native localStorage that lacks `clear()` and may not persist writes.
// We replace it on the jsdom window instance via Object.defineProperty (shadows the prototype
// getter) so every test runs against a predictable in-memory implementation.
function installMockStorage(): void {
  const store = new Map<string, string>();
  const mock: Storage = {
    getItem: (key: string): string | null => store.get(key) ?? null,
    setItem: (key: string, value: string): void => { store.set(key, value); },
    removeItem: (key: string): void => { store.delete(key); },
    clear: (): void => { store.clear(); },
    get length(): number { return store.size; },
    key: (n: number): string | null => [...store.keys()][n] ?? null,
  };
  Object.defineProperty(window, "localStorage", {
    value: mock,
    writable: true,
    configurable: true,
  });
}

describe("LocalStorageAdapter", () => {
  let adapter: LocalStorageAdapter;

  beforeEach(() => {
    installMockStorage();
    adapter = new LocalStorageAdapter();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("hiç set edilmemiş değerler için null döner", () => {
    expect(adapter.getAccessToken()).toBeNull();
    expect(adapter.getRefreshToken()).toBeNull();
    expect(adapter.getExpiresAt()).toBeNull();
  });

  it("setAccessToken + getAccessToken döngüsü", () => {
    adapter.setAccessToken("access-abc");
    expect(adapter.getAccessToken()).toBe("access-abc");
  });

  it("removeAccessToken sonrası null döner", () => {
    adapter.setAccessToken("access-abc");
    adapter.removeAccessToken();
    expect(adapter.getAccessToken()).toBeNull();
  });

  it("setRefreshToken + getRefreshToken döngüsü", () => {
    adapter.setRefreshToken("refresh-xyz");
    expect(adapter.getRefreshToken()).toBe("refresh-xyz");
  });

  it("setExpiresAt + getExpiresAt döngüsü (number olarak döner)", () => {
    const ts = 1700000000000;
    adapter.setExpiresAt(ts);
    expect(adapter.getExpiresAt()).toBe(ts);
    expect(typeof adapter.getExpiresAt()).toBe("number");
  });

  it("clear() tüm değerleri siler", () => {
    adapter.setAccessToken("access-abc");
    adapter.setRefreshToken("refresh-xyz");
    adapter.setExpiresAt(1700000000000);
    adapter.clear();
    expect(adapter.getAccessToken()).toBeNull();
    expect(adapter.getRefreshToken()).toBeNull();
    expect(adapter.getExpiresAt()).toBeNull();
  });

  it("window mevcut değilken hiçbir metot hata fırlatmaz", () => {
    vi.stubGlobal("window", undefined);
    const ssrAdapter = new LocalStorageAdapter();
    expect(() => {
      ssrAdapter.setAccessToken("tok");
      ssrAdapter.getAccessToken();
      ssrAdapter.removeAccessToken();
      ssrAdapter.setRefreshToken("ref");
      ssrAdapter.getRefreshToken();
      ssrAdapter.removeRefreshToken();
      ssrAdapter.setExpiresAt(Date.now());
      ssrAdapter.getExpiresAt();
      ssrAdapter.removeExpiresAt();
      ssrAdapter.clear();
    }).not.toThrow();
  });
});

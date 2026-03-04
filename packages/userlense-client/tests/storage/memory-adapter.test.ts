import { describe, it, expect, beforeEach } from "vitest";
import { MemoryAdapter } from "../../src/storage/memory";

describe("MemoryAdapter", () => {
  let adapter: MemoryAdapter;

  beforeEach(() => {
    adapter = new MemoryAdapter();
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

  it("removeExpiresAt sonrası null döner", () => {
    adapter.setExpiresAt(1700000000000);
    adapter.removeExpiresAt();
    expect(adapter.getExpiresAt()).toBeNull();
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
});

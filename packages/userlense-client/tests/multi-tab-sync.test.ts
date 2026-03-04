import { describe, it, expect, vi, afterEach } from "vitest";
import { LocalStorageAdapter } from "../src/storage/local-storage";
import { MemoryAdapter } from "../src/storage/memory";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Multi-tab sync", () => {
  it("LocalStorageAdapter başka tabdan token silinince onExternalLogout callback çağrılır", () => {
    const onExternalLogout = vi.fn();
    const adapter = new LocalStorageAdapter({ onExternalLogout });

    window.dispatchEvent(
      new StorageEvent("storage", {
        key: "ulk:access_token",
        newValue: null,
        oldValue: "old-token",
      }),
    );

    expect(onExternalLogout).toHaveBeenCalledTimes(1);
    adapter.destroy();
  });

  it("LocalStorageAdapter başka tabdan token yazılınca onExternalLogin callback çağrılır", () => {
    const onExternalLogin = vi.fn();
    const adapter = new LocalStorageAdapter({ onExternalLogin });

    window.dispatchEvent(
      new StorageEvent("storage", {
        key: "ulk:access_token",
        newValue: "new-token",
        oldValue: null,
      }),
    );

    expect(onExternalLogin).toHaveBeenCalledTimes(1);
    adapter.destroy();
  });

  it("MemoryAdapter StorageEvent listener eklemez", () => {
    const spy = vi.spyOn(window, "addEventListener");
    new MemoryAdapter();
    expect(spy).not.toHaveBeenCalledWith("storage", expect.any(Function));
    spy.mockRestore();
  });
});

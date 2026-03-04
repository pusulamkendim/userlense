import { describe, it, expect, vi, afterEach } from "vitest";
import { HttpWrapper } from "../src/http/wrapper";
import { EventEmitter } from "../src/core/event-emitter";
import {
  AuthError,
  PermissionError,
  LimitError,
  SessionExpiredError,
  NetworkError,
} from "../src/core/types";

type FakeResponse = { status: number; body?: unknown };

function makeFetch(responses: FakeResponse[]) {
  let i = 0;
  return vi.fn().mockImplementation(() => {
    const resp = responses[i++] ?? { status: 500, body: {} };
    return Promise.resolve({
      ok: resp.status >= 200 && resp.status < 300,
      status: resp.status,
      json: () => Promise.resolve(resp.body ?? {}),
    });
  });
}

function makeWrapper(
  overrides: {
    getToken?: () => string | null;
    ensureToken?: () => Promise<void>;
    emitter?: EventEmitter;
  } = {},
) {
  const emitter = overrides.emitter ?? new EventEmitter();
  return {
    wrapper: new HttpWrapper(
      "https://api.example.com",
      overrides.getToken ?? (() => "access-token"),
      overrides.ensureToken ?? vi.fn().mockResolvedValue(undefined),
      emitter,
    ),
    emitter,
  };
}

describe("HttpWrapper", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  // --- Envelope unwrap ---

  it("envelope success:true → data döner", async () => {
    const { wrapper } = makeWrapper();
    vi.stubGlobal("fetch", makeFetch([
      { status: 200, body: { success: true, data: { id: "1", name: "test" } } },
    ]));
    const result = await wrapper.request<{ id: string; name: string }>({
      method: "GET",
      path: "/test",
    });
    expect(result.id).toBe("1");
    expect(result.name).toBe("test");
  });

  it("envelope success:false → AuthError fırlatır (code + message)", async () => {
    const { wrapper } = makeWrapper();
    vi.stubGlobal("fetch", makeFetch([
      { status: 200, body: { success: false, error: { code: "INVALID_TOKEN", message: "Token invalid" } } },
    ]));
    const err = await wrapper.request({ method: "GET", path: "/test" }).catch((e) => e);
    expect(err).toBeInstanceOf(AuthError);
    expect(err).toMatchObject({ code: "INVALID_TOKEN", message: "Token invalid" });
  });

  it("envelope yok → yanıt olduğu gibi döner", async () => {
    const { wrapper } = makeWrapper();
    vi.stubGlobal("fetch", makeFetch([
      { status: 200, body: { id: "42", value: "raw" } },
    ]));
    const result = await wrapper.request<{ id: string; value: string }>({
      method: "GET",
      path: "/test",
    });
    expect(result.id).toBe("42");
    expect(result.value).toBe("raw");
  });

  // --- 401 retry ---

  it("401 → ensureToken → retry → başarı", async () => {
    const ensureToken = vi.fn().mockResolvedValue(undefined);
    const { wrapper } = makeWrapper({ ensureToken });
    vi.stubGlobal("fetch", makeFetch([
      { status: 401, body: {} },
      { status: 200, body: { success: true, data: { ok: true } } },
    ]));
    const result = await wrapper.request<{ ok: boolean }>({ method: "GET", path: "/test" });
    expect(result.ok).toBe(true);
    // initial ensureToken + after-401 ensureToken + retry-initial ensureToken = 3
    expect(ensureToken).toHaveBeenCalledTimes(3);
  });

  it("401 → retry → 401 → SessionExpiredError + session_expired event", async () => {
    const { wrapper, emitter } = makeWrapper();
    const handler = vi.fn();
    emitter.on("session_expired", handler);
    vi.stubGlobal("fetch", makeFetch([
      { status: 401, body: {} },
      { status: 401, body: {} },
    ]));
    await expect(
      wrapper.request({ method: "GET", path: "/test" }),
    ).rejects.toBeInstanceOf(SessionExpiredError);
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("skipAuth:true isteğinde 401 → SessionExpiredError emit edilmez, NetworkError fırlatır", async () => {
    const { wrapper, emitter } = makeWrapper();
    const handler = vi.fn();
    emitter.on("session_expired", handler);
    vi.stubGlobal("fetch", makeFetch([
      { status: 401, body: { message: "Unauthorized" } },
    ]));
    await expect(
      wrapper.request({ method: "POST", path: "/api/v1/auth/login", skipAuth: true }),
    ).rejects.toBeInstanceOf(NetworkError);
    expect(handler).not.toHaveBeenCalled();
  });

  // --- 403 ---

  it("403 → PermissionError fırlatır + permission_denied event (path + method)", async () => {
    const { wrapper, emitter } = makeWrapper();
    const handler = vi.fn();
    emitter.on("permission_denied", handler);
    vi.stubGlobal("fetch", makeFetch([
      { status: 403, body: { message: "Forbidden" } },
    ]));
    await expect(
      wrapper.request({ method: "GET", path: "/api/v1/resource" }),
    ).rejects.toBeInstanceOf(PermissionError);
    expect(handler).toHaveBeenCalledWith({ path: "/api/v1/resource", method: "GET" });
  });

  // --- 429 ---

  it("429 → LimitError + limit_exceeded event (reset_at)", async () => {
    const { wrapper, emitter } = makeWrapper();
    const handler = vi.fn();
    emitter.on("limit_exceeded", handler);
    vi.stubGlobal("fetch", makeFetch([
      {
        status: 429,
        body: {
          error: {
            message: "Too many requests",
            details: { reset_at: "2026-03-02T12:00:00Z" },
          },
        },
      },
    ]));
    const err = await wrapper.request({ method: "GET", path: "/test" }).catch((e) => e);
    expect(err).toBeInstanceOf(LimitError);
    expect((err as LimitError).reset_at).toBe("2026-03-02T12:00:00Z");
    expect(handler).toHaveBeenCalledWith({ reset_at: "2026-03-02T12:00:00Z" });
  });

  it("429 reset_at yoksa → limit_exceeded event payload'sız emit edilir", async () => {
    const { wrapper, emitter } = makeWrapper();
    const handler = vi.fn();
    emitter.on("limit_exceeded", handler);
    vi.stubGlobal("fetch", makeFetch([
      { status: 429, body: { error: { message: "Rate limited" } } },
    ]));
    await expect(
      wrapper.request({ method: "GET", path: "/test" }),
    ).rejects.toBeInstanceOf(LimitError);
    expect(handler).toHaveBeenCalledWith(undefined);
  });

  // --- diğer HTTP hataları ---

  it("500 → NetworkError fırlatır", async () => {
    const { wrapper } = makeWrapper();
    vi.stubGlobal("fetch", makeFetch([
      { status: 500, body: { message: "Internal Server Error" } },
    ]));
    await expect(
      wrapper.request({ method: "GET", path: "/test" }),
    ).rejects.toBeInstanceOf(NetworkError);
  });

  it("204 → undefined döner", async () => {
    const { wrapper } = makeWrapper();
    vi.stubGlobal("fetch", makeFetch([{ status: 204 }]));
    const result = await wrapper.request({ method: "DELETE", path: "/test" });
    expect(result).toBeUndefined();
  });
});

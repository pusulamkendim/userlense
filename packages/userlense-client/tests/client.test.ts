import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { UserlenseClient } from "../src/core/client";
import { HttpWrapper } from "../src/http/wrapper";
import { MemoryAdapter } from "../src/storage/memory";
import type { User } from "../src/core/types";

// vitest hoists variables starting with 'mock' above vi.mock()
const mockRequest = vi.fn();

vi.mock("../src/http/wrapper", () => ({
  HttpWrapper: vi.fn().mockImplementation(() => ({ request: mockRequest })),
}));

function makeUser(overrides?: Partial<User>): User {
  return {
    id: "user-1",
    email: "test@example.com",
    role: "user",
    plan: "free",
    permissions: ["read"],
    ...overrides,
  };
}

function makeAuthResponse(user = makeUser()) {
  return {
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      is_verified: true,
      plan: user.plan,
      permissions: user.permissions,
    },
    tokens: {
      access_token: makeJWT(user.permissions),
      refresh_token: "rt-xyz",
      token_type: "Bearer",
      expires_in: 3600,
    },
  };
}

function makeJWT(permissions: string[]): string {
  const payload = btoa(JSON.stringify({ permissions }));
  return `header.${payload}.sig`;
}

describe("UserlenseClient", () => {
  let storage: MemoryAdapter;
  let client: UserlenseClient;

  beforeEach(() => {
    mockRequest.mockReset();
    storage = new MemoryAdapter();
    client = new UserlenseClient({
      baseUrl: "https://api.example.com",
      storage,
    });
  });

  afterEach(() => {
    client.destroy();
    vi.mocked(HttpWrapper).mockClear();
  });

  // --- login ---

  it("login() başarılı — User döner", async () => {
    const user = makeUser();
    mockRequest.mockResolvedValue(makeAuthResponse(user));
    const result = await client.login("test@example.com", "pass");
    expect(result.email).toBe("test@example.com");
    expect(result.id).toBe("user-1");
  });

  it("login() başarılı — getState().isAuthenticated true olur", async () => {
    mockRequest.mockResolvedValue(makeAuthResponse());
    await client.login("test@example.com", "pass");
    expect(client.getState().isAuthenticated).toBe(true);
    expect(client.getState().user?.email).toBe("test@example.com");
  });

  it("login() sonrası 'login' event emit edilir", async () => {
    mockRequest.mockResolvedValue(makeAuthResponse());
    const handler = vi.fn();
    client.on("login", handler);
    await client.login("test@example.com", "pass");
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("login() başarısız — hata fırlatır ve state değişmez", async () => {
    mockRequest.mockRejectedValue(new Error("Unauthorized"));
    await expect(client.login("bad@example.com", "wrong")).rejects.toThrow("Unauthorized");
    expect(client.getState().isAuthenticated).toBe(false);
    expect(client.getState().user).toBeNull();
  });

  // --- logout ---

  it("logout() sonrası getState().isAuthenticated false olur", async () => {
    mockRequest
      .mockResolvedValueOnce(makeAuthResponse())  // login
      .mockResolvedValueOnce({});                  // logout
    await client.login("test@example.com", "pass");
    expect(client.getState().isAuthenticated).toBe(true);
    await client.logout();
    expect(client.getState().isAuthenticated).toBe(false);
  });

  it("logout() sonrası 'logout' event emit edilir", async () => {
    mockRequest.mockResolvedValue({});
    const handler = vi.fn();
    client.on("logout", handler);
    await client.logout();
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("logout() HTTP hata olsa bile token'lar temizlenir", async () => {
    mockRequest
      .mockResolvedValueOnce(makeAuthResponse())              // login
      .mockRejectedValueOnce(new Error("Server Error"));      // logout
    await client.login("test@example.com", "pass");
    expect(client.getState().isAuthenticated).toBe(true);
    await expect(client.logout()).rejects.toThrow("Server Error");
    expect(client.getState().isAuthenticated).toBe(false);
  });

  // --- getUser ---

  it("getUser() User döner", async () => {
    const user = makeUser({ email: "me@example.com" });
    storage.setExpiresAt(Date.now() + 3600 * 1000); // valid token
    mockRequest.mockResolvedValue(user);
    const result = await client.getUser();
    expect(result.email).toBe("me@example.com");
  });

  // --- can ---

  it("can() — mevcut permission için true döner", () => {
    storage.setAccessToken(makeJWT(["read", "write"]));
    expect(client.can("read")).toBe(true);
    expect(client.can("write")).toBe(true);
  });

  it("can() — olmayan permission için false döner", () => {
    storage.setAccessToken(makeJWT(["read"]));
    expect(client.can("admin")).toBe(false);
  });

  it("can() — token yoksa false döner", () => {
    // storage is empty
    expect(client.can("read")).toBe(false);
  });

  // --- register ---

  it("register() void döner ve 'registration_pending_verification' event emit eder", async () => {
    mockRequest.mockResolvedValue({ ok: true });
    const handler = vi.fn();
    client.on("registration_pending_verification", handler);
    const result = await client.register("new@example.com", "pass");
    expect(result).toBeUndefined();
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("register() sonrası isAuthenticated false kalır", async () => {
    mockRequest.mockResolvedValue({ ok: true });
    await client.register("new@example.com", "pass");
    expect(client.getState().isAuthenticated).toBe(false);
  });

  // --- verifyEmail ---

  it("verifyEmail() doğru endpoint'i çağırır", async () => {
    mockRequest.mockResolvedValue({ ok: true });
    await client.verifyEmail("plain-token-here");
    expect(mockRequest).toHaveBeenCalledWith(
      expect.objectContaining({
        method: "POST",
        path: expect.stringContaining("/verify-email"),
        body: { token: "plain-token-here" },
        skipAuth: true,
      })
    );
  });

  it("verifyEmail() 'email_verified' event emit eder", async () => {
    mockRequest.mockResolvedValue({ ok: true });
    const handler = vi.fn();
    client.on("email_verified", handler);
    await client.verifyEmail("tok");
    expect(handler).toHaveBeenCalledTimes(1);
  });

  // --- resendVerification ---

  it("resendVerification() void döner", async () => {
    mockRequest.mockResolvedValue({ ok: true });
    const result = await client.resendVerification("any@example.com");
    expect(result).toBeUndefined();
  });

  it("resendVerification() doğru endpoint'i çağırır", async () => {
    mockRequest.mockResolvedValue({ ok: true });
    await client.resendVerification("user@example.com");
    expect(mockRequest).toHaveBeenCalledWith(
      expect.objectContaining({
        method: "POST",
        path: expect.stringContaining("/resend-verification"),
        skipAuth: true,
      })
    );
  });

  // --- requestPasswordReset ---

  it("requestPasswordReset() void döner", async () => {
    mockRequest.mockResolvedValue({ ok: true });
    const result = await client.requestPasswordReset("user@example.com");
    expect(result).toBeUndefined();
  });

  it("requestPasswordReset() doğru endpoint'i çağırır", async () => {
    mockRequest.mockResolvedValue({ ok: true });
    await client.requestPasswordReset("user@example.com");
    expect(mockRequest).toHaveBeenCalledWith(
      expect.objectContaining({
        method: "POST",
        path: expect.stringContaining("/request-password-reset"),
        skipAuth: true,
      })
    );
  });

  // --- resetPassword ---

  it("resetPassword() 'password_reset_complete' event emit eder", async () => {
    mockRequest.mockResolvedValue({ ok: true });
    const handler = vi.fn();
    client.on("password_reset_complete", handler);
    await client.resetPassword("reset-token", "NewPass123");
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("resetPassword() doğru body ile endpoint çağırır", async () => {
    mockRequest.mockResolvedValue({ ok: true });
    await client.resetPassword("reset-token", "NewPass123");
    expect(mockRequest).toHaveBeenCalledWith(
      expect.objectContaining({
        method: "POST",
        path: expect.stringContaining("/reset-password"),
        body: { token: "reset-token", new_password: "NewPass123" },
        skipAuth: true,
      })
    );
  });
});

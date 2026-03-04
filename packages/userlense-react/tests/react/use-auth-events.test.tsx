import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, act, cleanup } from "@testing-library/react";
import { AuthProvider } from "../../src/AuthProvider";
import { useAuthEvents } from "../../src/useAuthEvents";
import type { AuthEvent, AuthEventHandler, AuthEventPayload, UserlenseClient, User } from "@userlense/client";

function makeUser(): User {
  return {
    id: "user-1",
    email: "test@example.com",
    role: "user",
    plan: "free",
    permissions: [],
  };
}

let eventListeners: Map<string, AuthEventHandler[]>;

beforeEach(() => {
  eventListeners = new Map();
});

afterEach(() => {
  cleanup();
});

type MockFn = ReturnType<typeof vi.fn>;

function makeMockClient(overrides: { getUser?: MockFn } = {}): UserlenseClient {
  return {
    getUser: overrides.getUser ?? vi.fn().mockResolvedValue(makeUser()),
    login: vi.fn(),
    logout: vi.fn(),
    register: vi.fn(),
    can: vi.fn().mockReturnValue(false),
    hasStoredSession: vi.fn().mockReturnValue(false),
    on: vi.fn().mockImplementation((event: string, handler: AuthEventHandler) => {
      eventListeners.set(event, [...(eventListeners.get(event) ?? []), handler]);
    }),
    off: vi.fn().mockImplementation((event: string, handler: AuthEventHandler) => {
      eventListeners.set(
        event,
        (eventListeners.get(event) ?? []).filter((h) => h !== handler),
      );
    }),
    refresh: vi.fn(),
    getState: vi.fn().mockReturnValue({ isAuthenticated: false, user: null, isLoading: false }),
    destroy: vi.fn(),
  } as unknown as UserlenseClient;
}

function TestComp({ event, onEvent }: { event: AuthEvent; onEvent: AuthEventHandler }) {
  useAuthEvents(event, onEvent);
  return null;
}

describe("useAuthEvents", () => {
  it("handler mount'ta client.on ile kaydedilir", () => {  // E01
    const client = makeMockClient();
    const handler = vi.fn();

    render(
      <AuthProvider client={client}>
        <TestComp event="login" onEvent={handler} />
      </AuthProvider>,
    );

    expect(client.on).toHaveBeenCalledWith("login", expect.any(Function));
  });

  it("event tetiklenince handler çağrılır", async () => {  // E02
    const client = makeMockClient();
    const handler = vi.fn();

    render(
      <AuthProvider client={client}>
        <TestComp event="login" onEvent={handler} />
      </AuthProvider>,
    );

    await act(async () => {
      for (const h of eventListeners.get("login") ?? []) h();
    });

    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("unmount sonrası client.off çağrılır", () => {  // E03
    const client = makeMockClient();
    const handler = vi.fn();

    const { unmount } = render(
      <AuthProvider client={client}>
        <TestComp event="login" onEvent={handler} />
      </AuthProvider>,
    );

    unmount();

    expect(client.off).toHaveBeenCalledWith("login", expect.any(Function));
  });

  it("event adı değişince eski off, yeni on çağrılır", async () => {  // E04
    const client = makeMockClient();
    const handler = vi.fn();

    const { rerender } = render(
      <AuthProvider client={client}>
        <TestComp event="login" onEvent={handler} />
      </AuthProvider>,
    );

    await act(async () => {
      rerender(
        <AuthProvider client={client}>
          <TestComp event="logout" onEvent={handler} />
        </AuthProvider>,
      );
    });

    expect(client.off).toHaveBeenCalledWith("login", expect.any(Function));
    expect(client.on).toHaveBeenCalledWith("logout", expect.any(Function));
  });

  it("event payload handler'a iletilir", async () => {  // E05
    const client = makeMockClient();
    const handler = vi.fn();

    render(
      <AuthProvider client={client}>
        <TestComp event="logout" onEvent={handler} />
      </AuthProvider>,
    );

    const payload: AuthEventPayload = { reason: "other_tab" };
    await act(async () => {
      for (const h of eventListeners.get("logout") ?? []) h(payload);
    });

    expect(handler).toHaveBeenCalledWith(payload);
  });
});

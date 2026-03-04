import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { vi } from "vitest";
import { AuthProvider } from "@userlense/react";
import type { AuthEventHandler, UserlenseClient, User } from "@userlense/client";
import { ToastProvider } from "../src/components/Toast/ToastProvider";

export function makeUser(): User {
  return {
    id: "user-1",
    email: "test@example.com",
    role: "user",
    plan: "free",
    permissions: [],
  };
}

export let eventListeners: Map<string, AuthEventHandler[]>;

export function resetEventListeners() {
  eventListeners = new Map();
}

type MockFn = ReturnType<typeof vi.fn>;

export function makeMockClient(overrides: {
  getUser?: MockFn;
  login?: MockFn;
  register?: MockFn;
  logout?: MockFn;
  can?: MockFn;
} = {}): UserlenseClient {
  return {
    getUser: overrides.getUser ?? vi.fn().mockResolvedValue(makeUser()),
    login: overrides.login ?? vi.fn().mockImplementation(async () => {
      for (const h of eventListeners.get("login") ?? []) h();
    }),
    logout: overrides.logout ?? vi.fn().mockImplementation(async () => {
      for (const h of eventListeners.get("logout") ?? []) h();
    }),
    register: overrides.register ?? vi.fn().mockImplementation(async () => {
      for (const h of eventListeners.get("login") ?? []) h();
    }),
    can: overrides.can ?? vi.fn().mockReturnValue(false),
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

export function renderWithProviders(
  ui: ReactElement,
  client: UserlenseClient = makeMockClient(),
) {
  return render(
    <ToastProvider>
      <AuthProvider client={client}>
        {ui}
      </AuthProvider>
    </ToastProvider>,
  );
}

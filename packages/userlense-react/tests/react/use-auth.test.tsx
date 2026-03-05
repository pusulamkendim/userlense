import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, act, waitFor, cleanup } from "@testing-library/react";
import { AuthProvider } from "../../src/AuthProvider";
import { useAuth } from "../../src/useAuth";
import { usePermission } from "../../src/usePermission";
import { AuthError } from "@userlense/client";
import type { AuthEventHandler, UserlenseClient, User } from "@userlense/client";

function makeUser(): User {
  return {
    id: "user-1",
    email: "test@example.com",
    role: "user",
    plan: "free",
    permissions: ["read"],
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

function makeMockClient(overrides: {
  getUser?: MockFn;
  login?: MockFn;
  register?: MockFn;
  can?: MockFn;
} = {}): UserlenseClient {
  const getUser = overrides.getUser ?? vi.fn().mockResolvedValue(makeUser());
  const login =
    overrides.login ??
    vi.fn().mockImplementation(async () => {
      for (const h of eventListeners.get("login") ?? []) h();
    });
  const can = overrides.can ?? vi.fn().mockReturnValue(false);

  return {
    getUser,
    login,
    logout: vi.fn().mockImplementation(async () => {
      for (const h of eventListeners.get("logout") ?? []) h();
    }),
    can,
    on: vi.fn().mockImplementation((event: string, handler: AuthEventHandler) => {
      eventListeners.set(event, [...(eventListeners.get(event) ?? []), handler]);
    }),
    off: vi.fn().mockImplementation((event: string, handler: AuthEventHandler) => {
      eventListeners.set(
        event,
        (eventListeners.get(event) ?? []).filter((h) => h !== handler),
      );
    }),
    hasStoredSession: vi.fn().mockReturnValue(true),
    refresh: vi.fn(),
    register: overrides.register ?? vi.fn().mockImplementation(async () => {
      for (const h of eventListeners.get("login") ?? []) h();
    }),
    getState: vi.fn().mockReturnValue({ isAuthenticated: false, user: null, isLoading: false }),
    destroy: vi.fn(),
    getOAuthUrl: vi.fn().mockReturnValue("https://accounts.google.com/o/oauth2/v2/auth?mock=true"),
    exchangeOAuthCode: vi.fn().mockImplementation(async () => {
      for (const h of eventListeners.get("login") ?? []) h();
    }),
  } as unknown as UserlenseClient;
}

describe("useAuth / AuthProvider", () => {
  it("Mount'ta isLoading başlangıçta true, getUser() tamamlanınca false olur", async () => {
    let resolveGetUser!: (user: User) => void;
    const getUser = vi.fn().mockReturnValue(
      new Promise<User>((resolve) => {
        resolveGetUser = resolve;
      }),
    );
    const client = makeMockClient({ getUser });

    function TestComp() {
      const { isLoading } = useAuth();
      return <div data-testid="loading">{String(isLoading)}</div>;
    }

    render(
      <AuthProvider client={client}>
        <TestComp />
      </AuthProvider>,
    );

    expect(screen.getByTestId("loading").textContent).toBe("true");

    await act(async () => {
      resolveGetUser(makeUser());
    });

    expect(screen.getByTestId("loading").textContent).toBe("false");
  });

  it("getUser() başarılıysa isAuthenticated true ve user set edilir", async () => {
    const user = makeUser();
    const client = makeMockClient({ getUser: vi.fn().mockResolvedValue(user) });

    function TestComp() {
      const { isAuthenticated, user: u } = useAuth();
      return (
        <div>
          <div data-testid="auth">{String(isAuthenticated)}</div>
          <div data-testid="email">{u?.email ?? ""}</div>
        </div>
      );
    }

    render(
      <AuthProvider client={client}>
        <TestComp />
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId("auth").textContent).toBe("true");
    });
    expect(screen.getByTestId("email").textContent).toBe("test@example.com");
  });

  it("getUser() başarısız olursa isAuthenticated false kalır", async () => {
    const client = makeMockClient({
      getUser: vi.fn().mockRejectedValue(new AuthError("Unauthorized", "UNAUTHORIZED")),
    });

    function TestComp() {
      const { isAuthenticated, isLoading } = useAuth();
      return (
        <div>
          <div data-testid="auth">{String(isAuthenticated)}</div>
          <div data-testid="loading">{String(isLoading)}</div>
        </div>
      );
    }

    render(
      <AuthProvider client={client}>
        <TestComp />
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId("loading").textContent).toBe("false");
    });
    expect(screen.getByTestId("auth").textContent).toBe("false");
  });

  it("login() başarılıysa isAuthenticated true olur", async () => {
    const getUser = vi
      .fn()
      .mockRejectedValueOnce(new AuthError("Not authed", "UNAUTHORIZED"))
      .mockResolvedValue(makeUser());
    const client = makeMockClient({ getUser });

    function TestComp() {
      const { isAuthenticated, isLoading, login } = useAuth();
      if (isLoading) return <div data-testid="loading">loading</div>;
      return (
        <div>
          <div data-testid="auth">{String(isAuthenticated)}</div>
          <button onClick={() => void login("a@b.com", "pass")}>Login</button>
        </div>
      );
    }

    render(
      <AuthProvider client={client}>
        <TestComp />
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId("auth")).toBeDefined();
    });
    expect(screen.getByTestId("auth").textContent).toBe("false");

    await act(async () => {
      screen.getByRole("button", { name: "Login" }).click();
    });

    await waitFor(() => {
      expect(screen.getByTestId("auth").textContent).toBe("true");
    });
  });

  it("logout() sonrası user null, isAuthenticated false olur", async () => {
    const client = makeMockClient();

    function TestComp() {
      const { isAuthenticated, user, logout } = useAuth();
      return (
        <div>
          <div data-testid="auth">{String(isAuthenticated)}</div>
          <div data-testid="user">{user?.email ?? "none"}</div>
          <button onClick={() => void logout()}>Logout</button>
        </div>
      );
    }

    render(
      <AuthProvider client={client}>
        <TestComp />
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId("auth").textContent).toBe("true");
    });

    await act(async () => {
      screen.getByRole("button", { name: "Logout" }).click();
    });

    await waitFor(() => {
      expect(screen.getByTestId("auth").textContent).toBe("false");
      expect(screen.getByTestId("user").textContent).toBe("none");
    });
  });

  it("login() hata fırlatırsa error state güncellenir", async () => {
    const client = makeMockClient({
      login: vi.fn().mockRejectedValue(new AuthError("Invalid credentials", "UNAUTHORIZED")),
    });

    function TestComp() {
      const { error, login, isLoading } = useAuth();
      if (isLoading) return null;
      return (
        <div>
          <div data-testid="error">{error?.message ?? "none"}</div>
          <button onClick={() => void login("a@b.com", "bad")}>Login</button>
        </div>
      );
    }

    render(
      <AuthProvider client={client}>
        <TestComp />
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.queryByTestId("error")).not.toBeNull();
    });

    await act(async () => {
      screen.getByRole("button", { name: "Login" }).click();
    });

    await waitFor(() => {
      expect(screen.getByTestId("error").textContent).toBe("Invalid credentials");
    });
  });

  it("usePermission — can() true döndürüyorsa true verir", async () => {
    const client = makeMockClient({ can: vi.fn().mockReturnValue(true) });

    function TestComp() {
      const result = usePermission("x:y");
      return <div data-testid="perm">{String(result)}</div>;
    }

    render(
      <AuthProvider client={client}>
        <TestComp />
      </AuthProvider>,
    );

    expect(screen.getByTestId("perm").textContent).toBe("true");
  });

  it("useAuth AuthProvider dışında çağrılırsa hata fırlatır", () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    function TestComp() {
      useAuth();
      return null;
    }

    expect(() => render(<TestComp />)).toThrow("useAuth must be used within AuthProvider");

    consoleError.mockRestore();
  });

  it("register() başarılıysa isAuthenticated true olur", async () => {  // R01
    const getUser = vi
      .fn()
      .mockRejectedValueOnce(new AuthError("Not authed", "UNAUTHORIZED"))
      .mockResolvedValue(makeUser());
    const client = makeMockClient({ getUser });

    function TestComp() {
      const { isAuthenticated, isLoading, register } = useAuth();
      if (isLoading) return <div data-testid="loading">loading</div>;
      return (
        <div>
          <div data-testid="auth">{String(isAuthenticated)}</div>
          <button onClick={() => void register("new@example.com", "password123")}>
            Register
          </button>
        </div>
      );
    }

    render(
      <AuthProvider client={client}>
        <TestComp />
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId("auth")).toBeDefined();
    });

    await act(async () => {
      screen.getByRole("button", { name: "Register" }).click();
    });

    await waitFor(() => {
      expect(screen.getByTestId("auth").textContent).toBe("true");
    });
  });

  it("register() hata fırlatırsa error state güncellenir", async () => {  // R02
    const client = makeMockClient({
      register: vi.fn().mockRejectedValue(
        new AuthError("Email already registered", "CONFLICT"),
      ),
    });

    function TestComp() {
      const { error, register, isLoading } = useAuth();
      if (isLoading) return null;
      return (
        <div>
          <div data-testid="error">{error?.message ?? "none"}</div>
          <button onClick={() => void register("taken@example.com", "password123")}>
            Register
          </button>
        </div>
      );
    }

    render(
      <AuthProvider client={client}>
        <TestComp />
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.queryByTestId("error")).not.toBeNull();
    });

    await act(async () => {
      screen.getByRole("button", { name: "Register" }).click();
    });

    await waitFor(() => {
      expect(screen.getByTestId("error").textContent).toBe("Email already registered");
    });
  });
});

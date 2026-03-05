import { useState, useEffect, useLayoutEffect, useCallback } from "react";
import type { ReactNode } from "react";
import type { UserlenseClient, User, OAuthProvider } from "@userlense/client";
import { AuthError } from "@userlense/client";
import { AuthContext } from "./AuthContext";

interface AuthProviderProps {
  client: UserlenseClient;
  children: ReactNode;
}

interface State {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: AuthError | null;
}

export function AuthProvider({ client, children }: AuthProviderProps) {
  const [state, setState] = useState<State>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,
  });

  // Runs synchronously after DOM mutations but before the browser paints.
  // If there are no stored tokens we know for certain the user is not authenticated,
  // so we resolve isLoading immediately — eliminating the flash of login page / spinner.
  useLayoutEffect(() => {
    if (!client.hasStoredSession()) {
      setState((prev) => ({ ...prev, isLoading: false }));
    }
  }, [client]);

  useEffect(() => {
    let cancelled = false;

    void client.getUser().then((user) => {
      if (!cancelled) {
        setState({ user, isAuthenticated: true, isLoading: false, error: null });
      }
    }).catch(() => {
      if (!cancelled) {
        setState({ user: null, isAuthenticated: false, isLoading: false, error: null });
      }
    });

    const handleLogin = () => {
      void client.getUser().then((user) => {
        setState({ user, isAuthenticated: true, isLoading: false, error: null });
      }).catch(() => {});
    };

    const handleLogout = () => {
      setState({ user: null, isAuthenticated: false, isLoading: false, error: null });
    };

    const handleTokenRefreshed = () => {
      void client.getUser().then((user) => {
        setState((prev) => ({ ...prev, user }));
      }).catch(() => {});
    };

    client.on("login", handleLogin);
    client.on("logout", handleLogout);
    client.on("token_refreshed", handleTokenRefreshed);

    return () => {
      cancelled = true;
      client.off("login", handleLogin);
      client.off("logout", handleLogout);
      client.off("token_refreshed", handleTokenRefreshed);
    };
  }, [client]);

  const login = useCallback(async (email: string, password: string): Promise<void> => {
    setState((prev) => ({ ...prev, error: null }));
    try {
      await client.login(email, password);
    } catch (err) {
      setState((prev) => ({
        ...prev,
        error: err instanceof AuthError ? err : new AuthError(String(err), "UNKNOWN"),
      }));
    }
  }, [client]);

  const register = useCallback(async (email: string, password: string): Promise<void> => {
    setState((prev) => ({ ...prev, error: null }));
    try {
      await client.register(email, password);
      // register() emits "registration_pending_verification" — no session issued
    } catch (err) {
      setState((prev) => ({
        ...prev,
        error: err instanceof AuthError ? err : new AuthError(String(err), "UNKNOWN"),
      }));
      throw err;
    }
  }, [client]);

  const logout = useCallback(async (): Promise<void> => {
    await client.logout();
  }, [client]);

  const can = useCallback((permission: string): boolean => client.can(permission), [client]);

  const refreshUser = useCallback(async (): Promise<void> => {
    try {
      const user = await client.getUser();
      setState((prev) => ({ ...prev, user }));
    } catch {}
  }, [client]);

  const verifyEmail = useCallback(async (token: string): Promise<void> => {
    setState((prev) => ({ ...prev, error: null }));
    try {
      await client.verifyEmail(token);
    } catch (err) {
      setState((prev) => ({
        ...prev,
        error: err instanceof AuthError ? err : new AuthError(String(err), "UNKNOWN"),
      }));
      throw err;
    }
  }, [client]);

  const resendVerification = useCallback(async (email: string): Promise<void> => {
    setState((prev) => ({ ...prev, error: null }));
    try {
      await client.resendVerification(email);
    } catch (err) {
      setState((prev) => ({
        ...prev,
        error: err instanceof AuthError ? err : new AuthError(String(err), "UNKNOWN"),
      }));
      throw err;
    }
  }, [client]);

  const requestPasswordReset = useCallback(async (email: string): Promise<void> => {
    setState((prev) => ({ ...prev, error: null }));
    try {
      await client.requestPasswordReset(email);
    } catch (err) {
      setState((prev) => ({
        ...prev,
        error: err instanceof AuthError ? err : new AuthError(String(err), "UNKNOWN"),
      }));
      throw err;
    }
  }, [client]);

  const resetPassword = useCallback(async (token: string, newPassword: string): Promise<void> => {
    setState((prev) => ({ ...prev, error: null }));
    try {
      await client.resetPassword(token, newPassword);
    } catch (err) {
      setState((prev) => ({
        ...prev,
        error: err instanceof AuthError ? err : new AuthError(String(err), "UNKNOWN"),
      }));
      throw err;
    }
  }, [client]);

  const getOAuthUrl = useCallback(
    (provider: OAuthProvider, redirectUri: string): string =>
      client.getOAuthUrl(provider, redirectUri),
    [client],
  );

  const exchangeOAuthCode = useCallback(async (code: string): Promise<void> => {
    setState((prev) => ({ ...prev, error: null }));
    try {
      await client.exchangeOAuthCode(code);
    } catch (err) {
      setState((prev) => ({
        ...prev,
        error: err instanceof AuthError ? err : new AuthError(String(err), "UNKNOWN"),
      }));
      throw err;
    }
  }, [client]);

  return (
    <AuthContext.Provider value={{
      client,
      user: state.user,
      isAuthenticated: state.isAuthenticated,
      isLoading: state.isLoading,
      error: state.error,
      login,
      register,
      logout,
      can,
      refreshUser,
      verifyEmail,
      resendVerification,
      requestPasswordReset,
      resetPassword,
      getOAuthUrl,
      exchangeOAuthCode,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

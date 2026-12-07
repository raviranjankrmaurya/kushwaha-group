"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import type { AuthUser } from "@kushwaha/types";
import { ApiError, createApiClient, type ApiClient } from "@kushwaha/api-client";

interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  api: ApiClient;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  can: (permission: string) => boolean;
}

const AuthContext = createContext<AuthState | null>(null);

/**
 * Access tokens live in memory only (never localStorage) and are renewed from the
 * httpOnly refresh cookie. A page reload silently re-authenticates via /auth/refresh.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const tokenRef = useRef<string | null>(null);
  const router = useRouter();

  const api = useMemo(
    () =>
      createApiClient({
        getAccessToken: () => tokenRef.current,
        refreshAccessToken: async () => {
          try {
            const response = await fetch("/api/v1/auth/refresh", {
              method: "POST",
              credentials: "include",
              cache: "no-store",
            });
            if (!response.ok) return null;
            const data = (await response.json()) as { accessToken: string; user: AuthUser };
            tokenRef.current = data.accessToken;
            setUser(data.user);
            return data.accessToken;
          } catch {
            return null;
          }
        },
      }),
    [],
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch("/api/v1/auth/refresh", {
          method: "POST",
          credentials: "include",
          cache: "no-store",
        });
        if (response.ok) {
          const data = (await response.json()) as { accessToken: string; user: AuthUser };
          if (!cancelled) {
            tokenRef.current = data.accessToken;
            setUser(data.user);
          }
        }
      } catch {
        // No session: the login screen handles it.
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const response = await api.auth.login(email, password);
      tokenRef.current = response.accessToken;
      setUser(response.user);
      router.replace("/");
      router.refresh();
    },
    [api, router],
  );

  const logout = useCallback(async () => {
    try {
      await api.auth.logout();
    } catch {
      // Clearing local state is what matters; the server cookie may already be gone.
    }
    tokenRef.current = null;
    setUser(null);
    router.replace("/login");
  }, [api, router]);

  const can = useCallback(
    (permission: string) => Boolean(user?.permissions?.includes(permission)),
    [user],
  );

  const value = useMemo<AuthState>(
    () => ({ user, loading, api, login, logout, can }),
    [user, loading, api, login, logout, can],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}

export function describeError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) return "Your session expired. Please sign in again.";
    if (error.status === 403) return "You do not have permission to do that.";
    return error.message;
  }
  return "Something went wrong. Please try again.";
}

"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { apiRequest } from "@/src/lib/api";
import type { AuthContextType, AuthResponse, User } from "@/src/types/auth";

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined,
);

interface AuthProviderProps {
  children: ReactNode;
}

export default function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCurrentUser = useCallback(async (): Promise<User> => {
    const currentUser = await apiRequest<User>("/auth/me");
    setUser(currentUser);
    return currentUser;
  }, []);

  const login = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      await apiRequest<AuthResponse>("/auth/demo", {
        method: "POST",
      });

      await fetchCurrentUser();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Authentication failed";

      setUser(null);
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchCurrentUser]);

  const logout = useCallback(async () => {
    try {
      await apiRequest<{ message: string }>("/auth/logout", {
        method: "POST",
      });
    } finally {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function initializeAuth() {
      try {
        await fetchCurrentUser();
      } catch {
        try {
          await apiRequest<AuthResponse>("/auth/demo", {
            method: "POST",
          });

          const currentUser = await apiRequest<User>("/auth/me");

          if (active) {
            setUser(currentUser);
            setError(null);
          }
        } catch (err) {
          if (active) {
            setUser(null);
            setError(
              err instanceof Error
                ? err.message
                : "Unable to connect to the server",
            );
          }
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    initializeAuth();

    return () => {
      active = false;
    };
  }, [fetchCurrentUser]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

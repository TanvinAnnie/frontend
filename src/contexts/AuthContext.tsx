"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  clearAuthStorage,
  getAccessToken,
  getRefreshToken,
  getStoredUser,
  saveAuthTokens,
  saveStoredUser,
} from "@/lib/auth-storage";
import { registerAuthFailureHandler } from "@/lib/api";
import {
  authService,
  type LoginPayload,
  type RegisterPayload,
} from "@/services/auth.service";
import type { AuthUser } from "@/types/rbac";

export interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<AuthUser>;
  register: (payload: RegisterPayload) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<AuthUser | null>;
}

export const AuthContext = React.createContext<AuthContextValue | undefined>(
  undefined
);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = React.useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = React.useState<boolean>(true);

  const handleAuthFailure = React.useCallback(() => {
    clearAuthStorage();
    setUser(null);
    router.replace("/login");
  }, [router]);

  React.useEffect(() => {
    return registerAuthFailureHandler(handleAuthFailure);
  }, [handleAuthFailure]);

  const refreshUser = React.useCallback(async (): Promise<AuthUser | null> => {
    try {
      const response = await authService.getMe();
      const fetchedUser = response.data.user;
      saveStoredUser(fetchedUser);
      setUser(fetchedUser);
      return fetchedUser;
    } catch {
      clearAuthStorage();
      setUser(null);
      return null;
    }
  }, []);

  React.useEffect(() => {
    let isMounted = true;

    const initializeAuth = async () => {
      const accessToken = getAccessToken();
      const refreshToken = getRefreshToken();

      if (!accessToken && !refreshToken) {
        if (isMounted) {
          setUser(null);
          setIsLoading(false);
        }
        return;
      }

      const cachedUser = getStoredUser();
      if (cachedUser && isMounted) {
        setUser(cachedUser);
      }

      await refreshUser();

      if (isMounted) {
        setIsLoading(false);
      }
    };

    void initializeAuth();

    return () => {
      isMounted = false;
    };
  }, [refreshUser]);

  const login = React.useCallback(
    async (payload: LoginPayload): Promise<AuthUser> => {
      const response = await authService.login(payload);
      const { user: loggedInUser, accessToken, refreshToken } = response.data;

      saveAuthTokens(accessToken, refreshToken);
      saveStoredUser(loggedInUser);
      setUser(loggedInUser);
      return loggedInUser;
    },
    []
  );

  const register = React.useCallback(
    async (payload: RegisterPayload): Promise<AuthUser> => {
      const response = await authService.register(payload);
      return response.data.user;
    },
    []
  );

  const logout = React.useCallback(async (): Promise<void> => {
    const currentRefreshToken = getRefreshToken();

    try {
      if (currentRefreshToken) {
        await authService.logout(currentRefreshToken);
      }
    } catch {
      // Clear local session even if token revocation request fails
    } finally {
      clearAuthStorage();
      setUser(null);
      router.replace("/login");
    }
  }, [router]);

  const value = React.useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, isLoading, login, register, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

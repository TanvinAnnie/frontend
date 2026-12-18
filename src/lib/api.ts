import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { API_BASE_URL } from "@/lib/env";
import {
  clearAuthStorage,
  getAccessToken,
  getRefreshToken,
  saveAuthTokens,
} from "@/lib/auth-storage";
import type {
  ApiErrorResponse,
  ApiSuccessResponse,
  ValidationErrorItem,
} from "@/types/rbac";

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

interface RefreshResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
}

const AUTH_EXCLUDED_PATHS = [
  "/api/auth/login",
  "/api/auth/register",
  "/api/auth/refresh",
  "/api/auth/logout",
];

let onAuthFailureCallback: (() => void) | null = null;
let refreshPromise: Promise<string> | null = null;

export function registerAuthFailureHandler(handler: () => void): () => void {
  onAuthFailureCallback = handler;
  return () => {
    if (onAuthFailureCallback === handler) {
      onAuthFailureCallback = null;
    }
  };
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

async function refreshAccessToken(): Promise<string> {
  const currentRefreshToken = getRefreshToken();
  if (!currentRefreshToken) {
    throw new Error("Missing refresh token");
  }

  // Use raw axios (not apiClient) so refresh requests never enter this interceptor
  const response = await axios.post<ApiSuccessResponse<RefreshResponse>>(
    `${API_BASE_URL}/api/auth/refresh`,
    { refreshToken: currentRefreshToken },
    {
      headers: { "Content-Type": "application/json" },
      timeout: 15000,
    }
  );

  const { accessToken, refreshToken } = response.data.data;
  saveAuthTokens(accessToken, refreshToken);
  return accessToken;
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const status = error.response?.status;
    const requestUrl = originalRequest?.url ?? "";

    const isExcluded = AUTH_EXCLUDED_PATHS.some((path) =>
      requestUrl.includes(path)
    );

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isExcluded
    ) {
      originalRequest._retry = true;

      try {
        if (!refreshPromise) {
          refreshPromise = refreshAccessToken().finally(() => {
            refreshPromise = null;
          });
        }

        const newAccessToken = await refreshPromise;
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        clearAuthStorage();
        onAuthFailureCallback?.();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export interface ParsedApiError {
  status?: number;
  message: string;
  fieldErrors: ValidationErrorItem[];
}

export function parseApiError(error: unknown): ParsedApiError {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<ApiErrorResponse>;

    if (!axiosError.response) {
      return {
        message:
          "Unable to connect to the server. Please ensure the backend is running.",
        fieldErrors: [],
      };
    }

    const { status, data } = axiosError.response;
    return {
      status,
      message:
        data?.message ||
        (status >= 500
          ? "Internal server error. Please try again later."
          : "Request failed."),
      fieldErrors: Array.isArray(data?.errors) ? data.errors : [],
    };
  }

  return {
    message: "An unexpected error occurred.",
    fieldErrors: [],
  };
}

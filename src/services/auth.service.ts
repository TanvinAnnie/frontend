import { apiClient } from "@/lib/api";
import type { ApiSuccessResponse, AuthUser } from "@/types/rbac";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginResponseData {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
}

export interface RefreshResponseData {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
}

export const authService = {
  async register(
    payload: RegisterPayload
  ): Promise<ApiSuccessResponse<{ user: AuthUser }>> {
    const response = await apiClient.post<
      ApiSuccessResponse<{ user: AuthUser }>
    >("/api/auth/register", payload);
    return response.data;
  },

  async login(
    payload: LoginPayload
  ): Promise<ApiSuccessResponse<LoginResponseData>> {
    const response = await apiClient.post<
      ApiSuccessResponse<LoginResponseData>
    >("/api/auth/login", payload);
    return response.data;
  },

  async getMe(): Promise<ApiSuccessResponse<{ user: AuthUser }>> {
    const response = await apiClient.get<
      ApiSuccessResponse<{ user: AuthUser }>
    >("/api/auth/me");
    return response.data;
  },

  async refresh(
    refreshToken: string
  ): Promise<ApiSuccessResponse<RefreshResponseData>> {
    const response = await apiClient.post<
      ApiSuccessResponse<RefreshResponseData>
    >("/api/auth/refresh", { refreshToken });
    return response.data;
  },

  async logout(refreshToken: string): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.post<{ success: boolean; message: string }>(
      "/api/auth/logout",
      { refreshToken }
    );
    return response.data;
  },
};

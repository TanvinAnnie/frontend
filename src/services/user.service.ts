import { apiClient } from "@/lib/api";
import type {
  ApiSuccessResponse,
  AuthUser,
  PaginationMeta,
  PopulatedUser,
} from "@/types/rbac";

export interface GetUsersParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface GetUsersResponseData {
  users: PopulatedUser[];
  pagination: PaginationMeta;
}

export interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
}

export interface UpdateUserPayload {
  name?: string;
  email?: string;
  isActive?: boolean;
}

export const userService = {
  async getAllUsers(
    params: GetUsersParams = {}
  ): Promise<ApiSuccessResponse<GetUsersResponseData>> {
    const response = await apiClient.get<
      ApiSuccessResponse<GetUsersResponseData>
    >("/api/users", {
      params: {
        page: params.page ?? 1,
        limit: params.limit ?? 10,
        ...(params.search ? { search: params.search } : {}),
      },
    });
    return response.data;
  },

  async getSingleUser(
    id: string
  ): Promise<ApiSuccessResponse<{ user: PopulatedUser }>> {
    const response = await apiClient.get<
      ApiSuccessResponse<{ user: PopulatedUser }>
    >(`/api/users/${id}`);
    return response.data;
  },

  async createUser(
    payload: CreateUserPayload
  ): Promise<ApiSuccessResponse<{ user: AuthUser }>> {
    const response = await apiClient.post<
      ApiSuccessResponse<{ user: AuthUser }>
    >("/api/users", payload);
    return response.data;
  },

  async updateUser(
    id: string,
    payload: UpdateUserPayload
  ): Promise<ApiSuccessResponse<{ user: PopulatedUser }>> {
    const response = await apiClient.patch<
      ApiSuccessResponse<{ user: PopulatedUser }>
    >(`/api/users/${id}`, payload);
    return response.data;
  },

  async deleteUser(
    id: string
  ): Promise<ApiSuccessResponse<{ deletedUserId: string }>> {
    const response = await apiClient.delete<
      ApiSuccessResponse<{ deletedUserId: string }>
    >(`/api/users/${id}`);
    return response.data;
  },
};

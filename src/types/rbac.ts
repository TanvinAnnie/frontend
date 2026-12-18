export type RoleName = "admin" | "manager" | "editor" | "user";

export type PermissionName =
  | "users:create"
  | "users:read"
  | "users:update"
  | "users:delete"
  | "roles:create"
  | "roles:read"
  | "roles:update"
  | "roles:delete"
  | "roles:manage"
  | "content:create"
  | "content:read"
  | "content:update"
  | "content:delete"
  | "reports:read"
  | "profile:read"
  | "profile:update";

export interface ApiSuccessResponse<T> {
  success: true;
  message: string;
  data: T;
}

export interface ValidationErrorItem {
  field: string;
  message: string;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: ValidationErrorItem[];
}

/**
 * User shape returned by /api/auth/register, /api/auth/login, /api/auth/me, and POST /api/users
 */
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: RoleName;
  isActive: boolean;
}

/**
 * Populated user document returned by GET /api/users, GET /api/users/:id, and PATCH /api/users/:id
 */
export interface PopulatedUser {
  _id: string;
  name: string;
  email: string;
  role: {
    _id: string;
    name: RoleName;
  };
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface PaginationMeta {
  currentPage: number;
  limit: number;
  totalUsers: number;
  totalPages: number;
}

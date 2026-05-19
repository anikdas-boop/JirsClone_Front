import apiClient from "./apiClient";

// 1. Define your Data Transfer Objects (DTOs) for the frontend
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest extends LoginRequest {
  role: "Admin" | "User";
}

export interface AuthResponse {
  token: string;
  email: string;
  roles: string[];
}

// 2. Export the service functions
export const authService = {
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>("/auth/login", data);
    return response.data;
  },

  register: async (data: RegisterRequest): Promise<string> => {
    const response = await apiClient.post<string>("/auth/register", data);
    return response.data;
  },

  logout: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("token");
    }
  },
};
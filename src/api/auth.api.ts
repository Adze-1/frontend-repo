import axiosInstance from './axios';
import type { User } from '../utils/auth';
import { mockApi, USE_MOCK_API } from './mock-api';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  phone: string;
  role: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export const authApi = {
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    if (USE_MOCK_API) {
      return mockApi.login(data.email, data.password);
    }
    const response = await axiosInstance.post<AuthResponse>('/auth/login', data);
    return response.data;
  },

  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    if (USE_MOCK_API) {
      return mockApi.register(data);
    }
    const response = await axiosInstance.post<AuthResponse>('/auth/register', data);
    return response.data;
  },

  logout: async (): Promise<void> => {
    await axiosInstance.post('/auth/logout');
  },

  verifyToken: async (): Promise<User> => {
    const response = await axiosInstance.get<User>('/auth/verify');
    return response.data;
  },
};
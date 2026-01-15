import axiosInstance from './axios';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'citizen' | 'officer' | 'surveyor' | 'admin';
  isActive: boolean;
  createdAt: string;
}

export const usersApi = {
  getAll: async (): Promise<User[]> => {
    const response = await axiosInstance.get<User[]>('/users');
    return response.data;
  },

  getStats: async (): Promise<{ totalUsers: number }> => {
    const response = await axiosInstance.get<{ totalUsers: number }>('/users/stats');
    return response.data;
  },
};
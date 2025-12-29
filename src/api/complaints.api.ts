import axiosInstance from './axios';
import type { ComplaintStatus } from '../utils/constants';
import { mockApi, USE_MOCK_API } from './mock-api';

export interface Complaint {
  id: string;
  complaintNumber: string;
  subject: string;
  description: string;
  parcelNumber?: string;
  status: ComplaintStatus;
  submittedBy: string;
  submittedAt: string;
  response?: string;
  respondedAt?: string;
  respondedBy?: string;
}

export interface CreateComplaintRequest {
  subject: string;
  description: string;
  parcelNumber?: string;
}

export interface RespondToComplaintRequest {
  response: string;
  status: ComplaintStatus;
}

export const complaintsApi = {
  getAll: async (): Promise<Complaint[]> => {
    if (USE_MOCK_API) {
      return mockApi.getAllComplaints();
    }
    const response = await axiosInstance.get<Complaint[]>('/complaints');
    return response.data;
  },

  getById: async (id: string): Promise<Complaint> => {
    const response = await axiosInstance.get<Complaint>(`/complaints/${id}`);
    return response.data;
  },

  getMyComplaints: async (): Promise<Complaint[]> => {
    if (USE_MOCK_API) {
      return mockApi.getMyComplaints();
    }
    const response = await axiosInstance.get<Complaint[]>('/complaints/my');
    return response.data;
  },

  create: async (data: CreateComplaintRequest): Promise<Complaint> => {
    if (USE_MOCK_API) {
      return mockApi.createComplaint(data);
    }
    const response = await axiosInstance.post<Complaint>('/complaints', data);
    return response.data;
  },

  respond: async (id: string, data: RespondToComplaintRequest): Promise<Complaint> => {
    const response = await axiosInstance.patch<Complaint>(`/complaints/${id}/respond`, data);
    return response.data;
  },
};
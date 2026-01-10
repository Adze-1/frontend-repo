import axiosInstance from './axios';
import type { ComplaintStatus } from '../utils/constants';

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
    const response = await axiosInstance.get<Complaint[]>('/complaints');
    return response.data;
  },

  getById: async (id: string): Promise<Complaint> => {
    const response = await axiosInstance.get<Complaint>(`/complaints/${id}`);
    return response.data;
  },

  getMyComplaints: async (): Promise<Complaint[]> => {
    const response = await axiosInstance.get<Complaint[]>('/complaints/my');
    return response.data;
  },

  create: async (data: CreateComplaintRequest): Promise<Complaint> => {
    const response = await axiosInstance.post<Complaint>('/complaints', data);
    return response.data;
  },

  respond: async (id: string, data: RespondToComplaintRequest): Promise<Complaint> => {
    const response = await axiosInstance.patch<Complaint>(`/complaints/${id}/respond`, data);
    return response.data;
  },
};
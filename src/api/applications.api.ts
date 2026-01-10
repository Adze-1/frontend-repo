import axiosInstance from './axios';
import type { ApplicationStatus } from '../utils/constants';

export interface Application {
  id: string;
  applicationNumber: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  parcelLocation: string;
  area: number;
  status: ApplicationStatus;
  documents: string[];
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  comments?: string;
}

export interface CreateApplicationRequest {
  parcelLocation: string;
  area: number;
  documents: File[];
}

export interface UpdateApplicationStatusRequest {
  status: ApplicationStatus;
  comments?: string;
}

export const applicationsApi = {
  getAll: async (): Promise<Application[]> => {
    const response = await axiosInstance.get<Application[]>('/applications');
    return response.data;
  },

  getById: async (id: string): Promise<Application> => {
    const response = await axiosInstance.get<Application>(`/applications/${id}`);
    return response.data;
  },

  getMyApplications: async (): Promise<Application[]> => {
    const response = await axiosInstance.get<Application[]>('/applications/my');
    return response.data;
  },

  create: async (data: CreateApplicationRequest): Promise<Application> => {
    const formData = new FormData();
    formData.append('parcelLocation', data.parcelLocation);
    formData.append('area', data.area.toString());
    data.documents.forEach((file) => {
      formData.append('documents', file);
    });

    const response = await axiosInstance.post<Application>('/applications', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  updateStatus: async (id: string, data: UpdateApplicationStatusRequest): Promise<Application> => {
    const response = await axiosInstance.patch<Application>(`/applications/${id}/status`, data);
    return response.data;
  },
};
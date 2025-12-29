import axiosInstance from './axios';
import { mockApi, USE_MOCK_API } from './mock-api';

export interface Parcel {
  id: string;
  parcelNumber: string;
  location: string;
  area: number;
  owner: string;
  status: string;
  coordinates: number[][];
  createdAt: string;
}

export interface VerifyLandRequest {
  parcelNumber?: string;
  location?: string;
}

export const parcelsApi = {
  getAll: async (): Promise<Parcel[]> => {
    const response = await axiosInstance.get<Parcel[]>('/parcels');
    return response.data;
  },

  getById: async (id: string): Promise<Parcel> => {
    const response = await axiosInstance.get<Parcel>(`/parcels/${id}`);
    return response.data;
  },

  verify: async (data: VerifyLandRequest): Promise<Parcel | null> => {
    if (USE_MOCK_API) {
      return mockApi.verifyParcel(data);
    }
    const response = await axiosInstance.post<Parcel | null>('/parcels/verify', data);
    return response.data;
  },

  uploadSurvey: async (parcelId: string, geoJsonData: unknown): Promise<Parcel> => {
    const response = await axiosInstance.post<Parcel>(`/parcels/${parcelId}/survey`, { geoJsonData });
    return response.data;
  },
};
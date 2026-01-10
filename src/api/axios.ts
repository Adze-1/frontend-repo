import axios from 'axios';
import { API_BASE_URL } from '../utils/constants';
import { getStoredToken } from '../utils/auth';

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      window.location.href = '/login';
    }
    
    // Extract error message from response
    const message = error.response?.data?.message || error.message || 'An error occurred';
    const enhancedError = new Error(message);
    
    // Preserve original error properties
    Object.assign(enhancedError, {
      response: error.response,
      status: error.response?.status,
    });
    
    return Promise.reject(enhancedError);
  }
);

export default axiosInstance;
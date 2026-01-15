import axios, { type AxiosError } from 'axios';
import { API_BASE_URL } from '../utils/constants';
import { getStoredToken } from '../utils/auth';

// Custom error class for better error handling
export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public errors?: Record<string, string[]>
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 seconds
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

// Response interceptor with improved error handling
axiosInstance.interceptors.response.use(
  (response) => response,
  (error: AxiosError<any>) => {
    let errorMessage = 'An unexpected error occurred. Please try again.';
    let statusCode = error.response?.status;
    let validationErrors: Record<string, string[]> | undefined;

    if (error.code === 'ECONNABORTED') {
      errorMessage = 'Request timeout. Please check your connection and try again.';
    } else if (error.code === 'ERR_NETWORK') {
      errorMessage = 'Network error. Please check your internet connection.';
    } else if (error.response) {
      // Server responded with error
      statusCode = error.response.status;

      switch (statusCode) {
        case 400:
          errorMessage = error.response.data?.message || 'Invalid request. Please check your input.';
          validationErrors = error.response.data?.errors;
          break;
        case 401:
          errorMessage = 'Session expired. Please login again.';
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          // Delay redirect to allow error message to show
          setTimeout(() => {
            window.location.href = '/login';
          }, 1500);
          break;
        case 403:
          errorMessage = 'You don\'t have permission to perform this action.';
          break;
        case 404:
          errorMessage = error.response.data?.message || 'Resource not found.';
          break;
        case 409:
          errorMessage = error.response.data?.message || 'A conflict occurred. The resource may already exist.';
          break;
        case 422:
          errorMessage = error.response.data?.message || 'Validation failed. Please check your input.';
          validationErrors = error.response.data?.errors;
          break;
        case 429:
          errorMessage = 'Too many requests. Please try again later.';
          break;
        case 500:
          errorMessage = 'Server error. Please try again later.';
          break;
        case 503:
          errorMessage = 'Service temporarily unavailable. Please try again later.';
          break;
        default:
          errorMessage = error.response.data?.message || errorMessage;
      }
    }

    return Promise.reject(new ApiError(errorMessage, statusCode, validationErrors));
  }
);

export default axiosInstance;
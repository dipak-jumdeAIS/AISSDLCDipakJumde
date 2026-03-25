import axios from 'axios';
import type { ApiResponse } from '../types';

/**
 * Shared Axios instance for all ITMS API calls.
 *
 * Base URL is read from the VITE_API_BASE_URL environment variable
 * (set in .env or .env.local).  Falls back to http://localhost:3000/api/v1
 * so the dev server works out of the box without any extra configuration.
 */
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Response interceptor: unwrap the { success, data, error, meta } envelope and
 * propagate API-level errors as rejected promises so call-sites only need to
 * handle one error path.
 */
apiClient.interceptors.response.use(
  (response) => {
    const envelope = response.data as ApiResponse<unknown>;
    if (!envelope.success) {
      return Promise.reject(new Error(envelope.error ?? 'Unknown API error'));
    }
    return response;
  },
  (error) => {
    // Extract the API error message when the server returned a JSON envelope.
    const message: string =
      error.response?.data?.error ?? error.message ?? 'Network error';
    return Promise.reject(new Error(message));
  }
);

export default apiClient;
export type { ApiResponse };

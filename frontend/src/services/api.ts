import axios from 'axios';

// API base URL - defaults to localhost:8000 (FastAPI default port)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// TypeScript interfaces matching backend schemas
export type MeetingCreate = {
  raw_notes: string;
  title?: string;
};

export type MeetingResponse = {
  id: string;
  title: string | null;
  raw_notes: string;
  summary: string | null;
  action_items: string[];
  key_decisions: string[];
  created_at: string; // ISO datetime string
};

export type MeetingListResponse = {
  id: string;
  title: string | null;
  created_at: string; // ISO datetime string
  summary_preview: string | null;
};

// API functions
export const api = {
  /**
   * Create a new meeting with AI processing
   */
  async createMeeting(data: MeetingCreate): Promise<MeetingResponse> {
    const response = await apiClient.post<MeetingResponse>('/api/meetings', data);
    return response.data;
  },

  /**
   * Get all meetings with optional search and pagination
   */
  async getMeetings(params?: {
    search?: string;
    skip?: number;
    limit?: number;
  }): Promise<MeetingListResponse[]> {
    const response = await apiClient.get<MeetingListResponse[]>('/api/meetings', {
      params,
    });
    return response.data;
  },

  /**
   * Get a single meeting by ID
   */
  async getMeeting(id: string): Promise<MeetingResponse> {
    const response = await apiClient.get<MeetingResponse>(`/api/meetings/${id}`);
    return response.data;
  },
};

// Error handling helper
export class ApiError extends Error {
  status?: number;
  data?: any;

  constructor(message: string, status?: number, data?: any) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

// Axios response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Server responded with error status
      throw new ApiError(
        error.response.data?.detail || error.message || 'An error occurred',
        error.response.status,
        error.response.data
      );
    } else if (error.request) {
      // Request made but no response received
      const url = error.config?.url || 'unknown';
      const baseURL = error.config?.baseURL || API_BASE_URL;
      throw new ApiError(
        `Network error: Could not reach the server at ${baseURL}${url}. Make sure the backend is running on port 8000.`,
        0
      );
    } else {
      // Something else happened
      throw new ApiError(error.message || 'An unexpected error occurred');
    }
  }
);

export default api;


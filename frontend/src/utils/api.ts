import { User, Note,  ApiResponse, LoginResponse, CreateNoteRequest } from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Enhanced API client with better error handling and retry logic
class ApiClient {
  private retryAttempts = 3;
  private retryDelay = 1000;

  private getAuthHeaders(): HeadersInit {
    const token = localStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` })
    };
  }

  private async delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private async request<T>(endpoint: string, options: RequestInit = {}, attempt = 1): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const config: RequestInit = {
      ...options,
      headers: {
        ...this.getAuthHeaders(),
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);
      
      // Handle different response types
      let data;
      const contentType = response.headers.get('content-type');
      
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        data = await response.text();
      }

      if (!response.ok) {
        // Handle specific HTTP status codes
        if (response.status === 401) {
          // Token expired or invalid
          this.handleAuthError();
          throw new Error('Authentication required. Please log in again.');
        }
        
        if (response.status === 403) {
          throw new Error('Access denied. You don\'t have permission to perform this action.');
        }
        
        if (response.status === 404) {
          throw new Error('Resource not found.');
        }
        
        if (response.status >= 500 && attempt < this.retryAttempts) {
          // Server error - retry
          await this.delay(this.retryDelay * attempt);
          return this.request<T>(endpoint, options, attempt + 1);
        }

        throw new Error(data?.message || `Request failed with status ${response.status}`);
      }

      return data;
    } catch (error) {
      if (error instanceof TypeError && error.message.includes('fetch')) {
        // Network error
        if (attempt < this.retryAttempts) {
          await this.delay(this.retryDelay * attempt);
          return this.request<T>(endpoint, options, attempt + 1);
        }
        throw new Error('Network error. Please check your connection and try again.');
      }
      
      console.error('API Error:', error);
      throw error;
    }
  }

  private handleAuthError(): void {
    // Clear stored auth data
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    // Redirect to login (you might want to emit an event instead)
    window.dispatchEvent(new CustomEvent('auth-error'));
  }

  // Authentication APIs
  async signup(data: { name: string; email: string; password: string }): Promise<ApiResponse> {
    return this.request('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async verifyOTP(data: { email: string; otp: string; name?: string }): Promise<LoginResponse> {
    return this.request('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async resendOTP(data: { email: string }): Promise<ApiResponse> {
    return this.request('/auth/resend-otp', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async login(data: { email: string; password: string }): Promise<LoginResponse> {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async googleAuth(data: { token: string }): Promise<LoginResponse> {
    return this.request('/auth/google', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async refreshToken(): Promise<{ token: string; user: User }> {
    return this.request('/auth/refresh', {
      method: 'POST',
    });
  }

  async logout(): Promise<void> {
    try {
      await this.request('/auth/logout', {
        method: 'POST',
      });
    } catch (error) {
      // Even if logout fails on server, clear local data
      console.warn('Logout request failed:', error);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  }

  async forgotPassword(data: { email: string }): Promise<ApiResponse> {
    return this.request('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async resetPassword(data: { token: string; password: string }): Promise<ApiResponse> {
    return this.request('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Notes APIs
  async getNotes(params?: { 
    page?: number; 
    limit?: number; 
    search?: string; 
    sortBy?: string; 
    sortOrder?: 'asc' | 'desc';
  }): Promise<{ notes: Note[]; totalCount: number; totalPages: number }> {
    const queryParams = new URLSearchParams();
    
    if (params?.page) queryParams.set('page', params.page.toString());
    if (params?.limit) queryParams.set('limit', params.limit.toString());
    if (params?.search) queryParams.set('search', params.search);
    if (params?.sortBy) queryParams.set('sortBy', params.sortBy);
    if (params?.sortOrder) queryParams.set('sortOrder', params.sortOrder);
    
    const query = queryParams.toString();
    const endpoint = query ? `/notes?${query}` : '/notes';
    
    return this.request(endpoint);
  }

  async createNote(data: CreateNoteRequest): Promise<{ note: Note }> {
    return this.request('/notes', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getNote(noteId: string): Promise<{ note: Note }> {
    return this.request(`/notes/${noteId}`);
  }

  async updateNote(noteId: string, data: Partial<CreateNoteRequest>): Promise<{ note: Note }> {
    return this.request(`/notes/${noteId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteNote(noteId: string): Promise<{ message: string }> {
    return this.request(`/notes/${noteId}`, {
      method: 'DELETE',
    });
  }

  async bulkDeleteNotes(noteIds: string[]): Promise<{ message: string; deletedCount: number }> {
    return this.request('/notes/bulk-delete', {
      method: 'DELETE',
      body: JSON.stringify({ noteIds }),
    });
  }

  // User APIs
  async getUserProfile(): Promise<{ user: User }> {
    return this.request('/user/profile');
  }

  async updateUserProfile(data: Partial<User>): Promise<{ user: User }> {
    return this.request('/user/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async changePassword(data: { currentPassword: string; newPassword: string }): Promise<ApiResponse> {
    return this.request('/user/change-password', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteAccount(data: { password: string }): Promise<ApiResponse> {
    return this.request('/user/account', {
      method: 'DELETE',
      body: JSON.stringify(data),
    });
  }

  async getUserStats(): Promise<{
    totalNotes: number;
    lastNoteUpdate: string | null;
    accountCreated: string;
    notesThisMonth: number;
    notesThisWeek: number;
  }> {
    return this.request('/user/stats');
  }

  // Utility methods
  async checkHealth(): Promise<{ status: string; timestamp: string }> {
    return this.request('/health', {}, 1); // No retries for health check
  }

  async uploadFile(file: File, folder?: string): Promise<{ url: string; filename: string }> {
    const formData = new FormData();
    formData.append('file', file);
    if (folder) formData.append('folder', folder);

    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/upload`, {
      method: 'POST',
      headers: {
        ...(token && { Authorization: `Bearer ${token}` })
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'File upload failed');
    }

    return response.json();
  }
}

// Create singleton instance
export const apiClient = new ApiClient();

// Enhanced validation functions
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
};

export const validatePassword = (password: string): boolean => {
  return password.length >= 6;
};

export const validateStrongPassword = (password: string): { 
  isValid: boolean; 
  errors: string[] 
} => {
  const errors: string[] = [];
  
  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }
  
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  
  if (!/\d/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('Password must contain at least one special character');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

export const validateOTP = (otp: string): boolean => {
  return /^\d{6}$/.test(otp.trim());
};

export const validateName = (name: string): boolean => {
  return name.trim().length >= 2 && name.trim().length <= 50;
};

export const validateNoteTitle = (title: string): boolean => {
  return title.trim().length >= 1 && title.trim().length <= 200;
};

export const validateNoteContent = (content: string): boolean => {
  return content.trim().length >= 1 && content.trim().length <= 10000;
};

// JWT token utilities
export const getToken = (): string | null => {
  return localStorage.getItem('token');
};

export const setToken = (token: string): void => {
  localStorage.setItem('token', token);
};

export const removeToken = (): void => {
  localStorage.removeItem('token');
};

export const isTokenValid = (token: string): boolean => {
  if (!token) return false;
  
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const currentTime = Date.now() / 1000;
    return payload.exp > currentTime;
  } catch {
    return false;
  }
};

export const decodeToken = (token: string): any => {
  try {
    const payload = atob(token.split('.')[1]);
    return JSON.parse(payload);
  } catch {
    return null;
  }
};

// Request interceptors for automatic token refresh
let isRefreshing = false;
let refreshSubscribers: Array<(token: string) => void> = [];

// const subscribeTokenRefresh = (cb: (token: string) => void) => {
//   refreshSubscribers.push(cb);
// };

const onRefreshed = (token: string) => {
  refreshSubscribers.map(cb => cb(token));
  refreshSubscribers = [];
};

export const setupTokenRefresh = (): void => {
  // Listen for auth errors
  window.addEventListener('auth-error', async () => {
    if (!isRefreshing) {
      isRefreshing = true;
      
      try {
        const response = await apiClient.refreshToken();
        setToken(response.token);
        onRefreshed(response.token);
      } catch (error) {
        // Refresh failed, redirect to login
        window.location.href = '/login';
      } finally {
        isRefreshing = false;
      }
    }
  });
};

// Error handling utilities
export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public code?: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const handleApiError = (error: any): string => {
  if (error instanceof ApiError) {
    return error.message;
  }
  
  if (error?.message) {
    return error.message;
  }
  
  return 'An unexpected error occurred. Please try again.';
};

// Network status utilities
export const checkNetworkStatus = (): boolean => {
  return navigator.onLine;
};

export const setupNetworkStatusListener = (
  onOnline: () => void,
  onOffline: () => void
): (() => void) => {
  const handleOnline = () => onOnline();
  const handleOffline = () => onOffline();
  
  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);
  
  return () => {
    window.removeEventListener('online', handleOnline);
    window.removeEventListener('offline', handleOffline);
  };
};
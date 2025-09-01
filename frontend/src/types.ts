export interface User {
  id: string;
  name: string;
  email: string;
  googleId?: string;
  isEmailVerified?: boolean;
  createdAt?: string;
}

export interface Note {
  id: string;
  userId: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt?: string;
}

export interface AuthFormData {
  email: string;
  password: string;
  name: string;
  otp: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface LoginResponse {
  user: User;
  token: string;
}

export interface CreateNoteRequest {
  title: string;
  content: string;
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  verifyOTP: (otp: string) => Promise<void>;
  googleAuth: () => Promise<void>;
}
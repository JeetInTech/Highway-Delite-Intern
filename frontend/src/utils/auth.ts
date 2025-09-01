import { User } from '../types';

// Token management
export const TOKEN_KEY = 'notes_app_token';
export const USER_KEY = 'notes_app_user';

export const getToken = (): string | null => {
  return localStorage.getItem(TOKEN_KEY);
};

export const setToken = (token: string): void => {
  localStorage.setItem(TOKEN_KEY, token);
};

export const removeToken = (): void => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

export const getStoredUser = (): User | null => {
  const userStr = localStorage.getItem(USER_KEY);
  if (!userStr) return null;
  
  try {
    return JSON.parse(userStr);
  } catch {
    return null;
  }
};

export const setStoredUser = (user: User): void => {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

// JWT token validation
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

export const isAuthenticated = (): boolean => {
  const token = getToken();
  return token ? isTokenValid(token) : false;
};

// Decode JWT payload
export const decodeToken = (token: string): any => {
  try {
    const payload = atob(token.split('.')[1]);
    return JSON.parse(payload);
  } catch {
    return null;
  }
};

// Input validation functions
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
};

export const validatePassword = (password: string): boolean => {
  return password.length >= 6;
};

export const validateName = (name: string): boolean => {
  return name.trim().length >= 2;
};

export const validateOTP = (otp: string): boolean => {
  return /^\d{6}$/.test(otp);
};

// Form validation
export interface ValidationErrors {
  email?: string;
  password?: string;
  name?: string;
  otp?: string;
}

export const validateSignupForm = (formData: {
  email: string;
  password: string;
  name: string;
}): ValidationErrors => {
  const errors: ValidationErrors = {};

  if (!validateEmail(formData.email)) {
    errors.email = 'Please enter a valid email address';
  }

  if (!validatePassword(formData.password)) {
    errors.password = 'Password must be at least 6 characters long';
  }

  if (!validateName(formData.name)) {
    errors.name = 'Name must be at least 2 characters long';
  }

  return errors;
};

export const validateLoginForm = (formData: {
  email: string;
  password: string;
}): ValidationErrors => {
  const errors: ValidationErrors = {};

  if (!validateEmail(formData.email)) {
    errors.email = 'Please enter a valid email address';
  }

  if (!formData.password) {
    errors.password = 'Password is required';
  }

  return errors;
};

export const validateOTPForm = (otp: string): ValidationErrors => {
  const errors: ValidationErrors = {};

  if (!validateOTP(otp)) {
    errors.otp = 'Please enter a valid 6-digit OTP';
  }

  return errors;
};

// Auto logout on token expiry
export const setupTokenExpiryCheck = (onTokenExpiry: () => void): (() => void) => {
  const checkTokenExpiry = () => {
    const token = getToken();
    if (token && !isTokenValid(token)) {
      onTokenExpiry();
    }
  };

  // Check every minute
  const interval = setInterval(checkTokenExpiry, 60000);

  // Return cleanup function
  return () => clearInterval(interval);
};

// Google OAuth helper - FIXED TYPE DECLARATION
declare global {
  interface Window {
    google: {
      accounts: {
        id: {
          initialize: (config: any) => void;
          prompt: () => void;
        };
      };
    };
  }
}

export const initializeGoogleAuth = (clientId: string): Promise<any> => {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined') {
      reject('Window object not available');
      return;
    }

    // Load Google Identity Services script
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.onload = () => {
      if (window.google) {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: resolve,
        });
      } else {
        reject('Google Identity Services failed to load');
      }
    };
    script.onerror = () => reject('Failed to load Google Identity Services');
    document.head.appendChild(script);
  });
};

// Session management
export const clearAllAuthData = (): void => {
  removeToken();
  // Clear any other auth-related data
  sessionStorage.clear();
};

// Password strength checker
export const getPasswordStrength = (password: string): {
  score: number;
  feedback: string;
} => {
  let score = 0;
  let feedback = '';

  if (password.length >= 8) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score++;

  switch (score) {
    case 0:
    case 1:
      feedback = 'Very weak';
      break;
    case 2:
      feedback = 'Weak';
      break;
    case 3:
      feedback = 'Fair';
      break;
    case 4:
      feedback = 'Good';
      break;
    case 5:
      feedback = 'Strong';
      break;
    default:
      feedback = 'Weak';
  }

  return { score, feedback };
};
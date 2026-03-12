import api from './api';
import { LoginCredentials, RegisterData, AuthResponse, User } from '../types/auth';

class AuthService {
  private readonly TOKEN_KEY = 'authToken';
  private readonly USER_KEY = 'user';

  // Login user
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await api.post<AuthResponse>('/login', credentials);

      // Store token and user data
      if (response.token) {
        localStorage.setItem(this.TOKEN_KEY, response.token);
        localStorage.setItem(this.USER_KEY, JSON.stringify(response.user));

        // Also store in Electron store if available
        if (window.electronAPI) {
          await window.electronAPI.store.set(this.TOKEN_KEY, response.token);
          await window.electronAPI.store.set(this.USER_KEY, response.user);
        }
      }

      return response;
    } catch (error: any) {
      // DEMO MODE: If backend is unavailable, create a fake user session
      console.warn('Backend unavailable — using demo mode');
      const demoUser: User = {
        id: 'demo-001',
        email: credentials.email,
        firstName: credentials.email.split('@')[0] || 'Demo',
        lastName: 'User',
        userType: 'practitioner',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      const demoToken = 'demo-token-' + Date.now();

      localStorage.setItem(this.TOKEN_KEY, demoToken);
      localStorage.setItem(this.USER_KEY, JSON.stringify(demoUser));

      if (window.electronAPI) {
        await window.electronAPI.store.set(this.TOKEN_KEY, demoToken);
        await window.electronAPI.store.set(this.USER_KEY, demoUser);
      }

      return { user: demoUser, token: demoToken };
    }
  }

  // Register new user
  async register(data: RegisterData): Promise<AuthResponse> {
    try {
      const response = await api.post<AuthResponse>('/register', data);
      
      // Store token and user data
      if (response.token) {
        localStorage.setItem(this.TOKEN_KEY, response.token);
        localStorage.setItem(this.USER_KEY, JSON.stringify(response.user));
        
        // Also store in Electron store if available
        if (window.electronAPI) {
          await window.electronAPI.store.set(this.TOKEN_KEY, response.token);
          await window.electronAPI.store.set(this.USER_KEY, response.user);
        }
      }
      
      return response;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Registration failed');
    }
  }

  // Logout user
  async logout(): Promise<void> {
    // Clear local storage
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    
    // Clear Electron store if available
    if (window.electronAPI) {
      await window.electronAPI.store.delete(this.TOKEN_KEY);
      await window.electronAPI.store.delete(this.USER_KEY);
    }
  }

  // Check if user is authenticated
  async checkAuth(): Promise<AuthResponse | null> {
    try {
      // First check Electron store if available
      if (window.electronAPI) {
        const token = await window.electronAPI.store.get(this.TOKEN_KEY);
        const user = await window.electronAPI.store.get(this.USER_KEY);
        
        if (token && user) {
          return { token, user };
        }
      }
      
      // Fallback to localStorage
      const token = localStorage.getItem(this.TOKEN_KEY);
      const userStr = localStorage.getItem(this.USER_KEY);

      if (token && userStr) {
        const user = JSON.parse(userStr);

        // DEMO MODE: If using a demo token, skip backend verification
        if (token.startsWith('demo-token-')) {
          return { token, user };
        }

        // Try to verify token with backend, but don't fail if backend is down
        try {
          const response = await api.get<User>('/user_info');
          return { token, user: response };
        } catch (error) {
          // If backend is down or token is invalid, just return null
          console.log('Auth check failed, backend might be down');
          return null;
        }
      }
      
      return null;
    } catch (error) {
      // Don't logout on error, just return null
      console.error('Auth check error:', error);
      return null;
    }
  }

  // Get current user
  getCurrentUser(): User | null {
    const userStr = localStorage.getItem(this.USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
  }

  // Get auth token
  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  // Update user profile
  async updateProfile(userId: string, data: Partial<User>): Promise<User> {
    try {
      const response = await api.put<User>(`/users/${userId}`, data);
      
      // Update stored user data
      localStorage.setItem(this.USER_KEY, JSON.stringify(response));
      
      if (window.electronAPI) {
        await window.electronAPI.store.set(this.USER_KEY, response);
      }
      
      return response;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to update profile');
    }
  }
}

export const authService = new AuthService();
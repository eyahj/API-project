import apiClient from '../lib/api/client';
import { API_ROUTES } from '../lib/utils/constants';
import { storage } from '../lib/utils/storage';
import type {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  User,
} from '../types/user.types';

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const authService = {
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response = await apiClient.post<ApiResponse<AuthResponse>>(
      API_ROUTES.AUTH.LOGIN,
      credentials
    );
    
    const { access_token, refresh_token, user } = response.data.data;
    
    // Store tokens and user
    storage.setAccessToken(access_token);
    storage.setRefreshToken(refresh_token);
    storage.setUser(user);
    
    return response.data.data;
  },

  async loginWithGoogle(credential: string): Promise<AuthResponse> {
    const response = await apiClient.post<ApiResponse<AuthResponse>>(
      API_ROUTES.AUTH.GOOGLE_LOGIN,
      { credential }
    );
    
    const { access_token, refresh_token, user } = response.data.data;
    
    // Store tokens and user
    storage.setAccessToken(access_token);
    storage.setRefreshToken(refresh_token);
    storage.setUser(user);
    
    return response.data.data;
  },

  async register(data: RegisterRequest): Promise<AuthResponse> {
    const response = await apiClient.post<ApiResponse<AuthResponse>>(
      API_ROUTES.AUTH.REGISTER,
      data
    );
    
    const { access_token, refresh_token, user } = response.data.data;
    
    // Store tokens and user
    storage.setAccessToken(access_token);
    storage.setRefreshToken(refresh_token);
    storage.setUser(user);
    
    return response.data.data;
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post(API_ROUTES.AUTH.LOGOUT);
    } catch (error) {
      // Ignore logout API errors - we'll clear local storage anyway
      console.log('Logout API call failed, clearing local storage anyway');
    } finally {
      // Clear local storage regardless of API response
      storage.clearAuth();
    }
  },

  async getCurrentUser(): Promise<User> {
    const response = await apiClient.get<ApiResponse<User>>(API_ROUTES.AUTH.ME);
    storage.setUser(response.data.data);
    return response.data.data;
  },

  async refreshToken(): Promise<string> {
    const refreshToken = storage.getRefreshToken();
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await apiClient.post<{ access_token: string }>(
      API_ROUTES.AUTH.REFRESH,
      {},
      {
        headers: {
          Authorization: `Bearer ${refreshToken}`,
        },
      }
    );

    storage.setAccessToken(response.data.access_token);
    return response.data.access_token;
  },

  isAuthenticated(): boolean {
    return !!storage.getAccessToken();
  },

  getStoredUser(): User | null {
    return storage.getUser();
  },
};

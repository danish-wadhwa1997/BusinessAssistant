import axios, { AxiosInstance, AxiosResponse } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  errors?: any[];
}

interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

interface LoginResponse {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    language: string;
    businessId: string;
    lastLogin: string;
  };
  business: {
    id: string;
    name: string;
    type: string;
    industry: string;
    settings: any;
  };
  tokens: AuthTokens;
}

interface RegisterData {
  user: {
    name: string;
    email: string;
    password: string;
    language: string;
  };
  business: {
    name: string;
    type: string;
    industry: string;
  };
}

class ApiService {
  private api: AxiosInstance;
  private baseURL: string;
  private isRefreshing = false;
  private failedQueue: Array<{
    resolve: (value?: any) => void;
    reject: (error?: any) => void;
  }> = [];

  constructor() {
    // Use localhost for development, your production URL for production
    this.baseURL = __DEV__ 
      ? 'http://localhost:5000/api'
      : 'https://your-backend-domain.com/api';

    this.api = axios.create({
      baseURL: this.baseURL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor to add auth token
    this.api.interceptors.request.use(
      async (config) => {
        const token = await this.getAccessToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor to handle token refresh
    this.api.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
          if (this.isRefreshing) {
            // If already refreshing, queue the request
            return new Promise((resolve, reject) => {
              this.failedQueue.push({ resolve, reject });
            }).then(() => {
              return this.api(originalRequest);
            }).catch((err) => {
              return Promise.reject(err);
            });
          }

          originalRequest._retry = true;
          this.isRefreshing = true;

          try {
            await this.refreshToken();
            this.processQueue(null);
            return this.api(originalRequest);
          } catch (refreshError) {
            this.processQueue(refreshError);
            await this.clearTokens();
            return Promise.reject(refreshError);
          } finally {
            this.isRefreshing = false;
          }
        }

        return Promise.reject(error);
      }
    );
  }

  private processQueue(error: any) {
    this.failedQueue.forEach(({ resolve, reject }) => {
      if (error) {
        reject(error);
      } else {
        resolve();
      }
    });
    this.failedQueue = [];
  }

  // Token management
  private async getAccessToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem('accessToken');
    } catch (error) {
      console.error('Error getting access token:', error);
      return null;
    }
  }

  private async getRefreshToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem('refreshToken');
    } catch (error) {
      console.error('Error getting refresh token:', error);
      return null;
    }
  }

  private async setTokens(tokens: AuthTokens): Promise<void> {
    try {
      await AsyncStorage.setItem('accessToken', tokens.accessToken);
      await AsyncStorage.setItem('refreshToken', tokens.refreshToken);
    } catch (error) {
      console.error('Error setting tokens:', error);
    }
  }

  private async clearTokens(): Promise<void> {
    try {
      await AsyncStorage.removeItem('accessToken');
      await AsyncStorage.removeItem('refreshToken');
    } catch (error) {
      console.error('Error clearing tokens:', error);
    }
  }

  private async refreshToken(): Promise<void> {
    const refreshToken = await this.getRefreshToken();
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await axios.post(`${this.baseURL}/auth/refresh`, {
      refreshToken,
    });

    if (response.data.success) {
      await this.setTokens(response.data.data.tokens);
    } else {
      throw new Error('Token refresh failed');
    }
  }

  // Authentication methods
  async login(email: string, password: string): Promise<LoginResponse> {
    try {
      const response: AxiosResponse<ApiResponse<LoginResponse>> = await this.api.post('/auth/login', {
        email,
        password,
      });

      if (response.data.success && response.data.data) {
        await this.setTokens(response.data.data.tokens);
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Login failed');
      }
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Login failed');
    }
  }

  async register(data: RegisterData): Promise<LoginResponse> {
    try {
      const response: AxiosResponse<ApiResponse<LoginResponse>> = await this.api.post('/auth/register', data);

      if (response.data.success && response.data.data) {
        await this.setTokens(response.data.data.tokens);
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Registration failed');
      }
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Registration failed');
    }
  }

  async logout(): Promise<void> {
    try {
      await this.api.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      await this.clearTokens();
    }
  }

  async getCurrentUser(): Promise<any> {
    try {
      const response: AxiosResponse<ApiResponse> = await this.api.get('/auth/me');
      return response.data.data;
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to get user info');
    }
  }

  // Business methods
  async getBusiness(): Promise<any> {
    try {
      const response: AxiosResponse<ApiResponse> = await this.api.get('/business');
      return response.data.data;
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to get business info');
    }
  }

  async updateBusiness(data: any): Promise<any> {
    try {
      const response: AxiosResponse<ApiResponse> = await this.api.put('/business', data);
      return response.data.data;
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to update business');
    }
  }

  // Cash Flow methods
  async getCashFlowEntries(params?: any): Promise<any[]> {
    try {
      const response: AxiosResponse<ApiResponse<any[]>> = await this.api.get('/cashflow', { params });
      return response.data.data || [];
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to get cash flow entries');
    }
  }

  async addCashFlowEntry(entry: any): Promise<any> {
    try {
      const response: AxiosResponse<ApiResponse> = await this.api.post('/cashflow', entry);
      return response.data.data;
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to add cash flow entry');
    }
  }

  async updateCashFlowEntry(id: string, entry: any): Promise<any> {
    try {
      const response: AxiosResponse<ApiResponse> = await this.api.put(`/cashflow/${id}`, entry);
      return response.data.data;
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to update cash flow entry');
    }
  }

  async deleteCashFlowEntry(id: string): Promise<void> {
    try {
      await this.api.delete(`/cashflow/${id}`);
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to delete cash flow entry');
    }
  }

  async getCashFlowAnalytics(params?: any): Promise<any> {
    try {
      const response: AxiosResponse<ApiResponse> = await this.api.get('/cashflow/analytics', { params });
      return response.data.data;
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to get cash flow analytics');
    }
  }

  // Analytics methods
  async trackInteraction(action: string, resource: string, metadata?: any): Promise<void> {
    try {
      await this.api.post('/analytics/track', {
        action,
        resource,
        metadata,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Failed to track interaction:', error);
      // Don't throw error for analytics tracking failures
    }
  }

  async getUsageAnalytics(): Promise<any> {
    try {
      const response: AxiosResponse<ApiResponse> = await this.api.get('/analytics/usage');
      return response.data.data;
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to get usage analytics');
    }
  }

  async getBusinessInsights(): Promise<any[]> {
    try {
      const response: AxiosResponse<ApiResponse<any[]>> = await this.api.get('/analytics/insights');
      return response.data.data || [];
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to get business insights');
    }
  }

  async getRecommendations(): Promise<string[]> {
    try {
      const response: AxiosResponse<ApiResponse<string[]>> = await this.api.get('/analytics/recommendations');
      return response.data.data || [];
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to get recommendations');
    }
  }

  // Chat methods
  async sendMessage(content: string, language: string): Promise<any> {
    try {
      const response: AxiosResponse<ApiResponse> = await this.api.post('/chat/message', {
        content,
        language,
      });
      return response.data.data;
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to send message');
    }
  }

  async getChatHistory(): Promise<any[]> {
    try {
      const response: AxiosResponse<ApiResponse<any[]>> = await this.api.get('/chat/history');
      return response.data.data || [];
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to get chat history');
    }
  }

  // Health check
  async healthCheck(): Promise<boolean> {
    try {
      const response = await axios.get(`${this.baseURL.replace('/api', '')}/health`);
      return response.status === 200;
    } catch (error) {
      return false;
    }
  }
}

export const apiService = new ApiService();
export default apiService;

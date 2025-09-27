import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, Business, AuthState } from '../../types/user';
import { generateSecureToken, hashPassword, verifyPassword } from '../security/SecurityService';

interface LoginCredentials {
  email: string;
  password: string;
}

interface RegisterData {
  user: {
    name: string;
    email: string;
    password: string;
    language: 'en' | 'hi' | 'pa';
  };
  business: {
    name: string;
    type: 'retail' | 'service' | 'manufacturing' | 'online' | 'hybrid';
    industry: string;
  };
}

interface AuthSession {
  token: string;
  refreshToken: string;
  expiresAt: Date;
  user: User;
  business: Business;
}

class AuthService {
  private currentSession: AuthSession | null = null;
  private readonly SESSION_KEY = 'auth_session';
  private readonly USERS_KEY = 'app_users';
  private readonly BUSINESSES_KEY = 'app_businesses';

  async initialize(): Promise<void> {
    try {
      const sessionData = await AsyncStorage.getItem(this.SESSION_KEY);
      if (sessionData) {
        const session = JSON.parse(sessionData);
        // Check if session is still valid
        if (new Date(session.expiresAt) > new Date()) {
          this.currentSession = session;
        } else {
          // Session expired, try to refresh
          await this.refreshSession();
        }
      }
    } catch (error) {
      console.error('Auth initialization error:', error);
      await this.clearSession();
    }
  }

  async login(credentials: LoginCredentials): Promise<{ user: User; business: Business }> {
    try {
      const users = await this.getUsers();
      const user = users.find(u => u.email.toLowerCase() === credentials.email.toLowerCase());
      
      if (!user) {
        throw new Error('User not found');
      }

      if (!user.isActive) {
        throw new Error('Account is deactivated');
      }

      // In a real app, you would verify the hashed password
      // For demo purposes, we'll accept any password
      const isValidPassword = await verifyPassword(credentials.password, user.passwordHash || '');
      
      if (!isValidPassword) {
        throw new Error('Invalid password');
      }

      // Update last login
      user.lastLogin = new Date();
      await this.updateUser(user);

      // Get business data
      const businesses = await this.getBusinesses();
      const business = businesses.find(b => b.id === user.businessId);
      
      if (!business) {
        throw new Error('Business not found');
      }

      // Create session
      const session: AuthSession = {
        token: generateSecureToken(),
        refreshToken: generateSecureToken(),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
        user,
        business,
      };

      this.currentSession = session;
      await AsyncStorage.setItem(this.SESSION_KEY, JSON.stringify(session));

      return { user, business };
    } catch (error) {
      throw new Error(error instanceof Error ? error.message : 'Login failed');
    }
  }

  async register(data: RegisterData): Promise<{ user: User; business: Business }> {
    try {
      // Check if user already exists
      const users = await this.getUsers();
      const existingUser = users.find(u => u.email.toLowerCase() === data.user.email.toLowerCase());
      
      if (existingUser) {
        throw new Error('User already exists');
      }

      // Create business first
      const business: Business = {
        id: generateSecureToken(),
        name: data.business.name,
        type: data.business.type,
        industry: data.business.industry,
        ownerId: '', // Will be set after user creation
        createdAt: new Date(),
        settings: {
          currency: 'USD',
          timezone: 'UTC',
          language: data.user.language,
          notifications: {
            email: true,
            push: true,
            voice: true,
          },
          privacy: {
            dataRetention: 365,
            shareAnalytics: false,
          },
        },
      };

      // Create user
      const user: User = {
        id: generateSecureToken(),
        email: data.user.email,
        name: data.user.name,
        businessId: business.id,
        role: 'owner',
        language: data.user.language,
        createdAt: new Date(),
        lastLogin: new Date(),
        isActive: true,
        passwordHash: await hashPassword(data.user.password),
      };

      // Update business owner
      business.ownerId = user.id;

      // Save to storage
      await this.saveUser(user);
      await this.saveBusiness(business);

      // Create session
      const session: AuthSession = {
        token: generateSecureToken(),
        refreshToken: generateSecureToken(),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        user,
        business,
      };

      this.currentSession = session;
      await AsyncStorage.setItem(this.SESSION_KEY, JSON.stringify(session));

      return { user, business };
    } catch (error) {
      throw new Error(error instanceof Error ? error.message : 'Registration failed');
    }
  }

  async logout(): Promise<void> {
    try {
      this.currentSession = null;
      await AsyncStorage.removeItem(this.SESSION_KEY);
    } catch (error) {
      throw new Error('Logout failed');
    }
  }

  async getCurrentUser(): Promise<{ user: User | null; business: Business | null }> {
    if (!this.currentSession) {
      return { user: null, business: null };
    }
    return {
      user: this.currentSession.user,
      business: this.currentSession.business,
    };
  }

  async updateProfile(userData: Partial<User>): Promise<User> {
    if (!this.currentSession) {
      throw new Error('No user logged in');
    }

    try {
      const updatedUser = { ...this.currentSession.user, ...userData };
      await this.updateUser(updatedUser);
      
      // Update session
      this.currentSession.user = updatedUser;
      await AsyncStorage.setItem(this.SESSION_KEY, JSON.stringify(this.currentSession));
      
      return updatedUser;
    } catch (error) {
      throw new Error('Profile update failed');
    }
  }

  async switchBusiness(businessId: string): Promise<Business> {
    if (!this.currentSession) {
      throw new Error('No user logged in');
    }

    try {
      const businesses = await this.getBusinesses();
      const business = businesses.find(b => b.id === businessId);
      
      if (!business) {
        throw new Error('Business not found');
      }

      // Check if user has access to this business
      if (this.currentSession.user.businessId !== businessId && this.currentSession.user.role !== 'owner') {
        throw new Error('Access denied');
      }

      // Update session
      this.currentSession.business = business;
      await AsyncStorage.setItem(this.SESSION_KEY, JSON.stringify(this.currentSession));
      
      return business;
    } catch (error) {
      throw new Error('Business switch failed');
    }
  }

  async refreshSession(): Promise<void> {
    if (!this.currentSession?.refreshToken) {
      throw new Error('No refresh token available');
    }

    try {
      // In a real app, you would validate the refresh token with your backend
      // For demo purposes, we'll just extend the session
      this.currentSession.expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
      await AsyncStorage.setItem(this.SESSION_KEY, JSON.stringify(this.currentSession));
    } catch (error) {
      await this.clearSession();
      throw new Error('Session refresh failed');
    }
  }

  async clearSession(): Promise<void> {
    this.currentSession = null;
    await AsyncStorage.removeItem(this.SESSION_KEY);
  }

  isAuthenticated(): boolean {
    return this.currentSession !== null && new Date(this.currentSession.expiresAt) > new Date();
  }

  getToken(): string | null {
    return this.currentSession?.token || null;
  }

  // Helper methods for data management
  private async getUsers(): Promise<User[]> {
    try {
      const data = await AsyncStorage.getItem(this.USERS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      return [];
    }
  }

  private async getBusinesses(): Promise<Business[]> {
    try {
      const data = await AsyncStorage.getItem(this.BUSINESSES_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      return [];
    }
  }

  private async saveUser(user: User): Promise<void> {
    const users = await this.getUsers();
    const existingIndex = users.findIndex(u => u.id === user.id);
    
    if (existingIndex >= 0) {
      users[existingIndex] = user;
    } else {
      users.push(user);
    }
    
    await AsyncStorage.setItem(this.USERS_KEY, JSON.stringify(users));
  }

  private async saveBusiness(business: Business): Promise<void> {
    const businesses = await this.getBusinesses();
    const existingIndex = businesses.findIndex(b => b.id === business.id);
    
    if (existingIndex >= 0) {
      businesses[existingIndex] = business;
    } else {
      businesses.push(business);
    }
    
    await AsyncStorage.setItem(this.BUSINESSES_KEY, JSON.stringify(businesses));
  }

  private async updateUser(user: User): Promise<void> {
    await this.saveUser(user);
  }
}

export const authService = new AuthService();

export const initializeAuthService = async () => {
  await authService.initialize();
};
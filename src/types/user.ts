export interface User {
  id: string;
  email: string;
  name: string;
  businessId: string;
  role: 'owner' | 'manager' | 'employee';
  language: 'en' | 'hi' | 'pa';
  createdAt: Date;
  lastLogin: Date;
  isActive: boolean;
}

export interface Business {
  id: string;
  name: string;
  type: 'retail' | 'service' | 'manufacturing' | 'online' | 'hybrid';
  industry: string;
  ownerId: string;
  createdAt: Date;
  settings: BusinessSettings;
}

export interface BusinessSettings {
  currency: string;
  timezone: string;
  language: 'en' | 'hi' | 'pa';
  notifications: {
    email: boolean;
    push: boolean;
    voice: boolean;
  };
  privacy: {
    dataRetention: number; // days
    shareAnalytics: boolean;
  };
}

export interface AuthState {
  user: User | null;
  business: Business | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

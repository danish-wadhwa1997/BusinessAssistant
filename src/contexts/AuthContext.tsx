import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { AuthState, User, Business } from '../types/user';
import { authService } from '../services/auth/AuthService';
import { authorizationService } from '../services/auth/AuthorizationService';
import { analyticsService } from '../services/analytics/AnalyticsService';

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  register: (userData: Partial<User>, businessData: Partial<Business>) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (userData: Partial<User>) => Promise<void>;
  switchBusiness: (businessId: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

type AuthAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_USER'; payload: User | null }
  | { type: 'SET_BUSINESS'; payload: Business | null }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_AUTHENTICATED'; payload: boolean };

const authReducer = (state: AuthState, action: AuthAction): AuthState => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_USER':
      return { ...state, user: action.payload };
    case 'SET_BUSINESS':
      return { ...state, business: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'SET_AUTHENTICATED':
      return { ...state, isAuthenticated: action.payload };
    default:
      return state;
  }
};

const initialState: AuthState = {
  user: null,
  business: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const { user, business } = await authService.getCurrentUser();
      
      if (user && business) {
        dispatch({ type: 'SET_USER', payload: user });
        dispatch({ type: 'SET_BUSINESS', payload: business });
        dispatch({ type: 'SET_AUTHENTICATED', payload: true });
      } else {
        dispatch({ type: 'SET_AUTHENTICATED', payload: false });
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Authentication error' });
      dispatch({ type: 'SET_AUTHENTICATED', payload: false });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const login = async (email: string, password: string) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      
      const { user, business } = await authService.login(email, password);
      
      // Set up authorization
      authorizationService.setCurrentUser(user);
      
      // Track login interaction
      await analyticsService.trackInteraction(
        user.id,
        business.id,
        'login',
        'auth',
        { timestamp: new Date().toISOString() }
      );
      
      dispatch({ type: 'SET_USER', payload: user });
      dispatch({ type: 'SET_BUSINESS', payload: business });
      dispatch({ type: 'SET_AUTHENTICATED', payload: true });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Login failed' });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const register = async (userData: Partial<User>, businessData: Partial<Business>) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      
      const { user, business } = await authService.register(userData, businessData);
      
      // Set up authorization
      authorizationService.setCurrentUser(user);
      
      // Track registration interaction
      await analyticsService.trackInteraction(
        user.id,
        business.id,
        'register',
        'auth',
        { 
          timestamp: new Date().toISOString(),
          businessType: business.type,
          industry: business.industry
        }
      );
      
      dispatch({ type: 'SET_USER', payload: user });
      dispatch({ type: 'SET_BUSINESS', payload: business });
      dispatch({ type: 'SET_AUTHENTICATED', payload: true });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Registration failed' });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const logout = async () => {
    try {
      // Track logout interaction
      if (state.user && state.business) {
        await analyticsService.trackInteraction(
          state.user.id,
          state.business.id,
          'logout',
          'auth',
          { timestamp: new Date().toISOString() }
        );
      }
      
      // Clear authorization
      authorizationService.setCurrentUser(null);
      
      await authService.logout();
      dispatch({ type: 'SET_USER', payload: null });
      dispatch({ type: 'SET_BUSINESS', payload: null });
      dispatch({ type: 'SET_AUTHENTICATED', payload: false });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Logout failed' });
    }
  };

  const updateProfile = async (userData: Partial<User>) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const updatedUser = await authService.updateProfile(userData);
      dispatch({ type: 'SET_USER', payload: updatedUser });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Profile update failed' });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const switchBusiness = async (businessId: string) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const business = await authService.switchBusiness(businessId);
      dispatch({ type: 'SET_BUSINESS', payload: business });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Business switch failed' });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const value: AuthContextType = {
    ...state,
    login,
    register,
    logout,
    updateProfile,
    switchBusiness,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

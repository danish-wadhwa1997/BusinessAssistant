import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { BusinessMetrics, CashFlowEntry, BusinessStrategy, ChatMessage } from '../types/business';
import { useAuth } from './AuthContext';
import { businessService } from '../services/business/BusinessService';
import { analyticsService } from '../services/analytics/AnalyticsService';

interface BusinessContextType {
  metrics: BusinessMetrics | null;
  cashFlowEntries: CashFlowEntry[];
  strategies: BusinessStrategy[];
  chatHistory: ChatMessage[];
  isLoading: boolean;
  error: string | null;
  
  // Cash Flow Actions
  addCashFlowEntry: (entry: Omit<CashFlowEntry, 'id' | 'businessId'>) => Promise<void>;
  updateCashFlowEntry: (id: string, entry: Partial<CashFlowEntry>) => Promise<void>;
  deleteCashFlowEntry: (id: string) => Promise<void>;
  
  // Strategy Actions
  createStrategy: (strategy: Omit<BusinessStrategy, 'id'>) => Promise<void>;
  updateStrategy: (id: string, strategy: Partial<BusinessStrategy>) => Promise<void>;
  deleteStrategy: (id: string) => Promise<void>;
  
  // Analytics Actions
  refreshMetrics: () => Promise<void>;
  getMetricsForPeriod: (startDate: Date, endDate: Date) => Promise<BusinessMetrics>;
  
  // Chat Actions
  sendMessage: (content: string, language: 'en' | 'hi' | 'pa') => Promise<void>;
  clearChatHistory: () => Promise<void>;
}

const BusinessContext = createContext<BusinessContextType | undefined>(undefined);

type BusinessAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_METRICS'; payload: BusinessMetrics | null }
  | { type: 'SET_CASH_FLOW'; payload: CashFlowEntry[] }
  | { type: 'ADD_CASH_FLOW'; payload: CashFlowEntry }
  | { type: 'UPDATE_CASH_FLOW'; payload: { id: string; entry: CashFlowEntry } }
  | { type: 'DELETE_CASH_FLOW'; payload: string }
  | { type: 'SET_STRATEGIES'; payload: BusinessStrategy[] }
  | { type: 'ADD_STRATEGY'; payload: BusinessStrategy }
  | { type: 'UPDATE_STRATEGY'; payload: { id: string; strategy: BusinessStrategy } }
  | { type: 'DELETE_STRATEGY'; payload: string }
  | { type: 'SET_CHAT_HISTORY'; payload: ChatMessage[] }
  | { type: 'ADD_MESSAGE'; payload: ChatMessage }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'CLEAR_ERROR' };

const businessReducer = (state: any, action: BusinessAction): any => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_METRICS':
      return { ...state, metrics: action.payload };
    case 'SET_CASH_FLOW':
      return { ...state, cashFlowEntries: action.payload };
    case 'ADD_CASH_FLOW':
      return { ...state, cashFlowEntries: [...state.cashFlowEntries, action.payload] };
    case 'UPDATE_CASH_FLOW':
      return {
        ...state,
        cashFlowEntries: state.cashFlowEntries.map((entry: CashFlowEntry) =>
          entry.id === action.payload.id ? action.payload.entry : entry
        ),
      };
    case 'DELETE_CASH_FLOW':
      return {
        ...state,
        cashFlowEntries: state.cashFlowEntries.filter((entry: CashFlowEntry) => entry.id !== action.payload),
      };
    case 'SET_STRATEGIES':
      return { ...state, strategies: action.payload };
    case 'ADD_STRATEGY':
      return { ...state, strategies: [...state.strategies, action.payload] };
    case 'UPDATE_STRATEGY':
      return {
        ...state,
        strategies: state.strategies.map((strategy: BusinessStrategy) =>
          strategy.id === action.payload.id ? action.payload.strategy : strategy
        ),
      };
    case 'DELETE_STRATEGY':
      return {
        ...state,
        strategies: state.strategies.filter((strategy: BusinessStrategy) => strategy.id !== action.payload),
      };
    case 'SET_CHAT_HISTORY':
      return { ...state, chatHistory: action.payload };
    case 'ADD_MESSAGE':
      return { ...state, chatHistory: [...state.chatHistory, action.payload] };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    default:
      return state;
  }
};

const initialState = {
  metrics: null,
  cashFlowEntries: [],
  strategies: [],
  chatHistory: [],
  isLoading: false,
  error: null,
};

export const BusinessProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(businessReducer, initialState);
  const { user, business } = useAuth();

  useEffect(() => {
    if (user && business) {
      loadBusinessData();
    }
  }, [user, business]);

  const loadBusinessData = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      
      const [metrics, cashFlowEntries, strategies, chatHistory] = await Promise.all([
        businessService.getMetrics(),
        businessService.getCashFlowEntries(),
        businessService.getStrategies(),
        businessService.getChatHistory(),
      ]);
      
      dispatch({ type: 'SET_METRICS', payload: metrics });
      dispatch({ type: 'SET_CASH_FLOW', payload: cashFlowEntries });
      dispatch({ type: 'SET_STRATEGIES', payload: strategies });
      dispatch({ type: 'SET_CHAT_HISTORY', payload: chatHistory });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to load business data' });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const addCashFlowEntry = async (entry: Omit<CashFlowEntry, 'id' | 'businessId'>) => {
    try {
      const newEntry = await businessService.addCashFlowEntry(entry);
      dispatch({ type: 'ADD_CASH_FLOW', payload: newEntry });
      
      // Track analytics
      if (user && business) {
        await analyticsService.trackInteraction(
          user.id,
          business.id,
          'add_cashflow_entry',
          'cashflow',
          {
            type: entry.type,
            category: entry.category,
            amount: entry.amount,
          }
        );
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to add cash flow entry' });
      throw error;
    }
  };

  const updateCashFlowEntry = async (id: string, entry: Partial<CashFlowEntry>) => {
    try {
      const updatedEntry = await businessService.updateCashFlowEntry(id, entry);
      dispatch({ type: 'UPDATE_CASH_FLOW', payload: { id, entry: updatedEntry } });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to update cash flow entry' });
      throw error;
    }
  };

  const deleteCashFlowEntry = async (id: string) => {
    try {
      await businessService.deleteCashFlowEntry(id);
      dispatch({ type: 'DELETE_CASH_FLOW', payload: id });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to delete cash flow entry' });
      throw error;
    }
  };

  const createStrategy = async (strategy: Omit<BusinessStrategy, 'id'>) => {
    try {
      const newStrategy = await businessService.createStrategy(strategy);
      dispatch({ type: 'ADD_STRATEGY', payload: newStrategy });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to create strategy' });
      throw error;
    }
  };

  const updateStrategy = async (id: string, strategy: Partial<BusinessStrategy>) => {
    try {
      const updatedStrategy = await businessService.updateStrategy(id, strategy);
      dispatch({ type: 'UPDATE_STRATEGY', payload: { id, strategy: updatedStrategy } });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to update strategy' });
      throw error;
    }
  };

  const deleteStrategy = async (id: string) => {
    try {
      await businessService.deleteStrategy(id);
      dispatch({ type: 'DELETE_STRATEGY', payload: id });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to delete strategy' });
      throw error;
    }
  };

  const refreshMetrics = async () => {
    try {
      const metrics = await businessService.getMetrics();
      dispatch({ type: 'SET_METRICS', payload: metrics });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to refresh metrics' });
      throw error;
    }
  };

  const getMetricsForPeriod = async (startDate: Date, endDate: Date) => {
    try {
      return await businessService.getMetricsForPeriod(startDate, endDate);
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to get metrics for period' });
      throw error;
    }
  };

  const sendMessage = async (content: string, language: 'en' | 'hi' | 'pa') => {
    try {
      const message = await businessService.sendMessage(content, language);
      dispatch({ type: 'ADD_MESSAGE', payload: message });
      
      // Track analytics
      if (user && business) {
        await analyticsService.trackInteraction(
          user.id,
          business.id,
          'send_chat_message',
          'chat',
          {
            language,
            messageLength: content.length,
          }
        );
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to send message' });
      throw error;
    }
  };

  const clearChatHistory = async () => {
    try {
      await businessService.clearChatHistory();
      dispatch({ type: 'SET_CHAT_HISTORY', payload: [] });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to clear chat history' });
      throw error;
    }
  };

  const value: BusinessContextType = {
    ...state,
    addCashFlowEntry,
    updateCashFlowEntry,
    deleteCashFlowEntry,
    createStrategy,
    updateStrategy,
    deleteStrategy,
    refreshMetrics,
    getMetricsForPeriod,
    sendMessage,
    clearChatHistory,
  };

  return <BusinessContext.Provider value={value}>{children}</BusinessContext.Provider>;
};

export const useBusiness = (): BusinessContextType => {
  const context = useContext(BusinessContext);
  if (context === undefined) {
    throw new Error('useBusiness must be used within a BusinessProvider');
  }
  return context;
};

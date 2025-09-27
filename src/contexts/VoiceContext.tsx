import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { VoiceState, VoiceConfig, SupportedLanguage } from '../types/voice';
import { voiceService } from '../services/voice/VoiceService';
import { analyticsService } from '../services/analytics/AnalyticsService';
import { useAuth } from './AuthContext';

interface VoiceContextType extends VoiceState {
  startListening: () => Promise<void>;
  stopListening: () => Promise<void>;
  speak: (text: string, language?: SupportedLanguage) => Promise<void>;
  updateConfig: (config: Partial<VoiceConfig>) => Promise<void>;
  processVoiceCommand: (command: string) => Promise<void>;
  setLanguage: (language: SupportedLanguage) => void;
}

const VoiceContext = createContext<VoiceContextType | undefined>(undefined);

type VoiceAction =
  | { type: 'SET_LISTENING'; payload: boolean }
  | { type: 'SET_SPEAKING'; payload: boolean }
  | { type: 'SET_PROCESSING'; payload: boolean }
  | { type: 'SET_LANGUAGE'; payload: SupportedLanguage }
  | { type: 'SET_TRANSCRIPT'; payload: string }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'CLEAR_ERROR' };

const voiceReducer = (state: VoiceState, action: VoiceAction): VoiceState => {
  switch (action.type) {
    case 'SET_LISTENING':
      return { ...state, isListening: action.payload };
    case 'SET_SPEAKING':
      return { ...state, isSpeaking: action.payload };
    case 'SET_PROCESSING':
      return { ...state, isProcessing: action.payload };
    case 'SET_LANGUAGE':
      return { ...state, currentLanguage: action.payload };
    case 'SET_TRANSCRIPT':
      return { ...state, transcript: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    default:
      return state;
  }
};

const initialState: VoiceState = {
  isListening: false,
  isSpeaking: false,
  isProcessing: false,
  currentLanguage: 'en',
  transcript: '',
  error: null,
};

export const VoiceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(voiceReducer, initialState);
  const { user, business } = useAuth();

  useEffect(() => {
    initializeVoice();
  }, []);

  const initializeVoice = async () => {
    try {
      await voiceService.initialize();
      const config = await voiceService.getConfig();
      dispatch({ type: 'SET_LANGUAGE', payload: config.language });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Voice initialization failed' });
    }
  };

  const startListening = async () => {
    try {
      dispatch({ type: 'CLEAR_ERROR' });
      dispatch({ type: 'SET_LISTENING', payload: true });
      await voiceService.startListening();
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to start listening' });
      dispatch({ type: 'SET_LISTENING', payload: false });
    }
  };

  const stopListening = async () => {
    try {
      dispatch({ type: 'SET_LISTENING', payload: false });
      const transcript = await voiceService.stopListening();
      dispatch({ type: 'SET_TRANSCRIPT', payload: transcript });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to stop listening' });
    }
  };

  const speak = async (text: string, language?: SupportedLanguage) => {
    try {
      dispatch({ type: 'CLEAR_ERROR' });
      dispatch({ type: 'SET_SPEAKING', payload: true });
      await voiceService.speak(text, language || state.currentLanguage);
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to speak' });
    } finally {
      dispatch({ type: 'SET_SPEAKING', payload: false });
    }
  };

  const updateConfig = async (config: Partial<VoiceConfig>) => {
    try {
      await voiceService.updateConfig(config);
      if (config.language) {
        dispatch({ type: 'SET_LANGUAGE', payload: config.language });
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to update voice config' });
    }
  };

  const processVoiceCommand = async (command: string) => {
    try {
      dispatch({ type: 'SET_PROCESSING', payload: true });
      await voiceService.processCommand(command);
      
      // Track voice command analytics
      if (user && business) {
        await analyticsService.trackInteraction(
          user.id,
          business.id,
          'voice_command',
          'voice',
          {
            command,
            language: state.currentLanguage,
            timestamp: new Date().toISOString(),
          }
        );
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to process command' });
    } finally {
      dispatch({ type: 'SET_PROCESSING', payload: false });
    }
  };

  const setLanguage = (language: SupportedLanguage) => {
    dispatch({ type: 'SET_LANGUAGE', payload: language });
    voiceService.setLanguage(language);
  };

  const value: VoiceContextType = {
    ...state,
    startListening,
    stopListening,
    speak,
    updateConfig,
    processVoiceCommand,
    setLanguage,
  };

  return <VoiceContext.Provider value={value}>{children}</VoiceContext.Provider>;
};

export const useVoice = (): VoiceContextType => {
  const context = useContext(VoiceContext);
  if (context === undefined) {
    throw new Error('useVoice must be used within a VoiceProvider');
  }
  return context;
};

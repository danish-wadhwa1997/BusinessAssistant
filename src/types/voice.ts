export type SupportedLanguage = 'en' | 'hi' | 'pa';

export interface VoiceConfig {
  language: SupportedLanguage;
  isEnabled: boolean;
  wakeWordEnabled: boolean;
  wakeWord: string;
  voiceSpeed: number; // 0.5 to 2.0
  voicePitch: number; // 0.5 to 2.0
}

export interface VoiceState {
  isListening: boolean;
  isSpeaking: boolean;
  isProcessing: boolean;
  currentLanguage: SupportedLanguage;
  transcript: string;
  error: string | null;
}

export interface VoiceCommand {
  id: string;
  command: string;
  action: string;
  parameters?: Record<string, any>;
  language: SupportedLanguage;
}

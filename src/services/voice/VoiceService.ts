import { Platform, PermissionsAndroid } from 'react-native';
import Voice from '@react-native-community/voice';
import Tts from 'react-native-tts';
import { VoiceConfig, SupportedLanguage, VoiceCommand } from '../../types/voice';

class VoiceService {
  private config: VoiceConfig = {
    language: 'en',
    isEnabled: true,
    wakeWordEnabled: true,
    wakeWord: 'Hey Assistant',
    voiceSpeed: 1.0,
    voicePitch: 1.0,
  };

  private isInitialized = false;

  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      // Request permissions
      await this.requestPermissions();

      // Initialize TTS
      await Tts.setDefaultLanguage(this.config.language);
      await Tts.setDefaultRate(this.config.voiceSpeed);
      await Tts.setDefaultPitch(this.config.voicePitch);

      // Set up Voice event listeners
      Voice.onSpeechStart = this.onSpeechStart;
      Voice.onSpeechEnd = this.onSpeechEnd;
      Voice.onSpeechResults = this.onSpeechResults;
      Voice.onSpeechError = this.onSpeechError;

      this.isInitialized = true;
    } catch (error) {
      console.error('Voice initialization error:', error);
      throw error;
    }
  }

  private async requestPermissions(): Promise<void> {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
      ]);
      
      if (granted['android.permission.RECORD_AUDIO'] !== PermissionsAndroid.RESULTS.GRANTED) {
        throw new Error('Microphone permission denied');
      }
    }
  }

  private onSpeechStart = (): void => {
    console.log('Speech started');
  };

  private onSpeechEnd = (): void => {
    console.log('Speech ended');
  };

  private onSpeechResults = (event: any): void => {
    console.log('Speech results:', event.value);
  };

  private onSpeechError = (event: any): void => {
    console.error('Speech error:', event.error);
  };

  async startListening(): Promise<void> {
    try {
      if (!this.isInitialized) {
        await this.initialize();
      }

      await Voice.start(this.config.language);
    } catch (error) {
      console.error('Start listening error:', error);
      throw error;
    }
  }

  async stopListening(): Promise<string> {
    try {
      await Voice.stop();
      return ''; // Return transcript from onSpeechResults
    } catch (error) {
      console.error('Stop listening error:', error);
      throw error;
    }
  }

  async speak(text: string, language?: SupportedLanguage): Promise<void> {
    try {
      if (language && language !== this.config.language) {
        await Tts.setDefaultLanguage(language);
      }

      await Tts.speak(text);
    } catch (error) {
      console.error('Speak error:', error);
      throw error;
    }
  }

  async setLanguage(language: SupportedLanguage): Promise<void> {
    this.config.language = language;
    await Tts.setDefaultLanguage(language);
  }

  async updateConfig(config: Partial<VoiceConfig>): Promise<void> {
    this.config = { ...this.config, ...config };
    
    if (config.voiceSpeed) {
      await Tts.setDefaultRate(config.voiceSpeed);
    }
    
    if (config.voicePitch) {
      await Tts.setDefaultPitch(config.voicePitch);
    }
  }

  async getConfig(): Promise<VoiceConfig> {
    return { ...this.config };
  }

  async processCommand(command: string): Promise<void> {
    try {
      // Process voice commands based on language and context
      const processedCommand = await this.parseCommand(command);
      await this.executeCommand(processedCommand);
    } catch (error) {
      console.error('Command processing error:', error);
      throw error;
    }
  }

  private async parseCommand(command: string): Promise<VoiceCommand> {
    // Simple command parsing - can be enhanced with NLP
    const lowerCommand = command.toLowerCase();
    
    if (lowerCommand.includes('cash flow') || lowerCommand.includes('revenue') || lowerCommand.includes('income')) {
      return {
        id: Date.now().toString(),
        command,
        action: 'navigate',
        parameters: { screen: 'CashFlow' },
        language: this.config.language,
      };
    }
    
    if (lowerCommand.includes('analytics') || lowerCommand.includes('report') || lowerCommand.includes('metrics')) {
      return {
        id: Date.now().toString(),
        command,
        action: 'navigate',
        parameters: { screen: 'BusinessAnalytics' },
        language: this.config.language,
      };
    }
    
    if (lowerCommand.includes('chat') || lowerCommand.includes('talk') || lowerCommand.includes('help')) {
      return {
        id: Date.now().toString(),
        command,
        action: 'navigate',
        parameters: { screen: 'Chat' },
        language: this.config.language,
      };
    }

    // Default to chat
    return {
      id: Date.now().toString(),
      command,
      action: 'chat',
      parameters: { message: command },
      language: this.config.language,
    };
  }

  private async executeCommand(command: VoiceCommand): Promise<void> {
    // Execute the parsed command
    switch (command.action) {
      case 'navigate':
        // Handle navigation - this would integrate with navigation
        console.log('Navigate to:', command.parameters?.screen);
        break;
      case 'chat':
        // Handle chat command
        console.log('Chat command:', command.parameters?.message);
        break;
      default:
        console.log('Unknown command:', command);
    }
  }

  // Wake word detection (simplified)
  async startWakeWordDetection(): Promise<void> {
    // This would integrate with a wake word detection library
    console.log('Wake word detection started');
  }

  async stopWakeWordDetection(): Promise<void> {
    console.log('Wake word detection stopped');
  }
}

export const voiceService = new VoiceService();

export const initializeVoiceService = async () => {
  await voiceService.initialize();
};

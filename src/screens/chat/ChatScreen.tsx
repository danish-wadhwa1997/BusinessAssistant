import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useBusiness } from '../../contexts/BusinessContext';
import { useVoice } from '../../contexts/VoiceContext';
import { useAuth } from '../../contexts/AuthContext';
import { ChatMessage } from '../../types/business';

const ChatScreen: React.FC = () => {
  const { chatHistory, sendMessage, isLoading } = useBusiness();
  const { speak, isListening, startListening, stopListening, transcript } = useVoice();
  const { user } = useAuth();
  
  const [inputText, setInputText] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState<'en' | 'hi' | 'pa'>('en');
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    if (chatHistory.length > 0) {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }
  }, [chatHistory]);

  useEffect(() => {
    if (transcript) {
      setInputText(transcript);
    }
  }, [transcript]);

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;

    try {
      await sendMessage(inputText.trim(), selectedLanguage);
      setInputText('');
    } catch (error) {
      Alert.alert('Error', 'Failed to send message');
    }
  };

  const handleVoiceInput = async () => {
    if (isListening) {
      await stopListening();
    } else {
      await startListening();
    }
  };

  const handleSpeakMessage = async (message: ChatMessage) => {
    if (message.type === 'assistant') {
      await speak(message.content, message.language);
    }
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getLanguageLabel = (lang: 'en' | 'hi' | 'pa') => {
    switch (lang) {
      case 'en': return 'English';
      case 'hi': return 'हिन्दी';
      case 'pa': return 'ਪੰਜਾਬੀ';
      default: return 'English';
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.header}>
        <Text style={styles.title}>AI Business Assistant</Text>
        <View style={styles.languageSelector}>
          {[
            { key: 'en', label: 'EN' },
            { key: 'hi', label: 'हि' },
            { key: 'pa', label: 'ਪੰ' },
          ].map((lang) => (
            <TouchableOpacity
              key={lang.key}
              style={[
                styles.languageButton,
                selectedLanguage === lang.key && styles.languageButtonActive,
              ]}
              onPress={() => setSelectedLanguage(lang.key as 'en' | 'hi' | 'pa')}
            >
              <Text
                style={[
                  styles.languageButtonText,
                  selectedLanguage === lang.key && styles.languageButtonTextActive,
                ]}
              >
                {lang.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <ScrollView
        ref={scrollViewRef}
        style={styles.messagesContainer}
        contentContainerStyle={styles.messagesContent}
      >
        {chatHistory.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateIcon}>💬</Text>
            <Text style={styles.emptyStateTitle}>Start a conversation</Text>
            <Text style={styles.emptyStateSubtitle}>
              Ask me anything about your business! I can help with:
            </Text>
            <View style={styles.suggestionList}>
              <Text style={styles.suggestionItem}>• Cash flow analysis</Text>
              <Text style={styles.suggestionItem}>• Business strategies</Text>
              <Text style={styles.suggestionItem}>• Market insights</Text>
              <Text style={styles.suggestionItem}>• Financial planning</Text>
            </View>
          </View>
        ) : (
          chatHistory.map((message) => (
            <View
              key={message.id}
              style={[
                styles.messageContainer,
                message.type === 'user' ? styles.userMessage : styles.assistantMessage,
              ]}
            >
              <View style={styles.messageHeader}>
                <Text style={styles.messageSender}>
                  {message.type === 'user' ? user?.name || 'You' : 'AI Assistant'}
                </Text>
                <Text style={styles.messageTime}>{formatTime(message.timestamp)}</Text>
              </View>
              
              <Text style={styles.messageContent}>{message.content}</Text>
              
              <View style={styles.messageFooter}>
                <Text style={styles.messageLanguage}>
                  {getLanguageLabel(message.language)}
                </Text>
                {message.type === 'assistant' && (
                  <TouchableOpacity
                    style={styles.speakButton}
                    onPress={() => handleSpeakMessage(message)}
                  >
                    <Text style={styles.speakButtonText}>🔊</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ))
        )}
      </ScrollView>

      <View style={styles.inputContainer}>
        <View style={styles.inputRow}>
          <TextInput
            style={styles.textInput}
            value={inputText}
            onChangeText={setInputText}
            placeholder={`Type your message in ${getLanguageLabel(selectedLanguage)}...`}
            placeholderTextColor="#999999"
            multiline
            maxLength={500}
          />
          
          <TouchableOpacity
            style={[
              styles.voiceButton,
              isListening && styles.voiceButtonActive,
            ]}
            onPress={handleVoiceInput}
          >
            <Text style={styles.voiceButtonText}>
              {isListening ? '🎤' : '🎙️'}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
            onPress={handleSendMessage}
            disabled={!inputText.trim() || isLoading}
          >
            <Text style={styles.sendButtonText}>
              {isLoading ? '⏳' : '➤'}
            </Text>
          </TouchableOpacity>
        </View>
        
        <Text style={styles.inputHint}>
          Use voice input for hands-free interaction • Switch languages anytime
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  languageSelector: {
    flexDirection: 'row',
  },
  languageButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginLeft: 4,
    backgroundColor: '#f0f0f0',
  },
  languageButtonActive: {
    backgroundColor: '#007AFF',
  },
  languageButtonText: {
    fontSize: 12,
    color: '#666666',
    fontWeight: '600',
  },
  languageButtonTextActive: {
    color: '#ffffff',
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: 20,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyStateIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  emptyStateSubtitle: {
    fontSize: 14,
    color: '#666666',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  suggestionList: {
    alignItems: 'flex-start',
  },
  suggestionItem: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 4,
    lineHeight: 20,
  },
  messageContainer: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    maxWidth: '85%',
  },
  userMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#007AFF',
  },
  assistantMessage: {
    alignSelf: 'flex-start',
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  messageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  messageSender: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666666',
  },
  messageTime: {
    fontSize: 11,
    color: '#999999',
  },
  messageContent: {
    fontSize: 14,
    lineHeight: 20,
    color: '#1a1a1a',
  },
  messageFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  messageLanguage: {
    fontSize: 10,
    color: '#999999',
  },
  speakButton: {
    padding: 4,
  },
  speakButtonText: {
    fontSize: 12,
  },
  inputContainer: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    color: '#1a1a1a',
    backgroundColor: '#f8f9fa',
    maxHeight: 100,
  },
  voiceButton: {
    marginLeft: 8,
    padding: 12,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
  },
  voiceButtonActive: {
    backgroundColor: '#FF3B30',
  },
  voiceButtonText: {
    fontSize: 16,
  },
  sendButton: {
    marginLeft: 8,
    padding: 12,
    borderRadius: 20,
    backgroundColor: '#007AFF',
  },
  sendButtonDisabled: {
    backgroundColor: '#a0a0a0',
  },
  sendButtonText: {
    fontSize: 16,
    color: '#ffffff',
  },
  inputHint: {
    fontSize: 11,
    color: '#999999',
    textAlign: 'center',
    marginTop: 8,
  },
});

export default ChatScreen;

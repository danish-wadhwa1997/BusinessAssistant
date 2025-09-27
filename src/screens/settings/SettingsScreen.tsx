import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Modal,
  TextInput,
} from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { useVoice } from '../../contexts/VoiceContext';
import { useBusiness } from '../../contexts/BusinessContext';

const SettingsScreen: React.FC = () => {
  const { user, business, updateProfile, logout } = useAuth();
  const { currentLanguage, setLanguage, updateConfig } = useVoice();
  const { clearChatHistory } = useBusiness();
  
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    language: user?.language || 'en',
  });

  const handleLanguageChange = async (language: 'en' | 'hi' | 'pa') => {
    try {
      setLanguage(language);
      await updateProfile({ language });
      setShowLanguageModal(false);
    } catch (error) {
      Alert.alert('Error', 'Failed to update language');
    }
  };

  const handleProfileUpdate = async () => {
    try {
      await updateProfile(profileData);
      setShowProfileModal(false);
      Alert.alert('Success', 'Profile updated successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile');
    }
  };

  const handleClearChatHistory = () => {
    Alert.alert(
      'Clear Chat History',
      'Are you sure you want to clear all chat history? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear', style: 'destructive', onPress: clearChatHistory },
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: logout },
      ]
    );
  };

  const getLanguageLabel = (lang: 'en' | 'hi' | 'pa') => {
    switch (lang) {
      case 'en': return 'English';
      case 'hi': return 'हिन्दी (Hindi)';
      case 'pa': return 'ਪੰਜਾਬੀ (Punjabi)';
      default: return 'English';
    }
  };

  const getBusinessTypeLabel = (type: string) => {
    switch (type) {
      case 'retail': return 'Retail';
      case 'service': return 'Service';
      case 'manufacturing': return 'Manufacturing';
      case 'online': return 'Online';
      case 'hybrid': return 'Hybrid';
      default: return 'Hybrid';
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>
        
        <TouchableOpacity
          style={styles.settingItem}
          onPress={() => setShowProfileModal(true)}
        >
          <View style={styles.settingContent}>
            <Text style={styles.settingLabel}>Profile</Text>
            <Text style={styles.settingValue}>{user?.name}</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
        
        <View style={styles.settingItem}>
          <View style={styles.settingContent}>
            <Text style={styles.settingLabel}>Email</Text>
            <Text style={styles.settingValue}>{user?.email}</Text>
          </View>
        </View>
        
        <View style={styles.settingItem}>
          <View style={styles.settingContent}>
            <Text style={styles.settingLabel}>Role</Text>
            <Text style={styles.settingValue}>{user?.role}</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Business</Text>
        
        <View style={styles.settingItem}>
          <View style={styles.settingContent}>
            <Text style={styles.settingLabel}>Business Name</Text>
            <Text style={styles.settingValue}>{business?.name}</Text>
          </View>
        </View>
        
        <View style={styles.settingItem}>
          <View style={styles.settingContent}>
            <Text style={styles.settingLabel}>Business Type</Text>
            <Text style={styles.settingValue}>{getBusinessTypeLabel(business?.type || 'hybrid')}</Text>
          </View>
        </View>
        
        <View style={styles.settingItem}>
          <View style={styles.settingContent}>
            <Text style={styles.settingLabel}>Industry</Text>
            <Text style={styles.settingValue}>{business?.industry}</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Voice & Language</Text>
        
        <TouchableOpacity
          style={styles.settingItem}
          onPress={() => setShowLanguageModal(true)}
        >
          <View style={styles.settingContent}>
            <Text style={styles.settingLabel}>Language</Text>
            <Text style={styles.settingValue}>{getLanguageLabel(currentLanguage)}</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
        
        <View style={styles.settingItem}>
          <View style={styles.settingContent}>
            <Text style={styles.settingLabel}>Voice Commands</Text>
            <Switch
              value={true}
              onValueChange={() => {}}
              trackColor={{ false: '#e0e0e0', true: '#007AFF' }}
              thumbColor="#ffffff"
            />
          </View>
        </View>
        
        <View style={styles.settingItem}>
          <View style={styles.settingContent}>
            <Text style={styles.settingLabel}>Wake Word Detection</Text>
            <Switch
              value={true}
              onValueChange={() => {}}
              trackColor={{ false: '#e0e0e0', true: '#007AFF' }}
              thumbColor="#ffffff"
            />
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Data & Privacy</Text>
        
        <TouchableOpacity
          style={styles.settingItem}
          onPress={handleClearChatHistory}
        >
          <View style={styles.settingContent}>
            <Text style={styles.settingLabel}>Clear Chat History</Text>
            <Text style={styles.settingSubtext}>Remove all conversation data</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
        
        <View style={styles.settingItem}>
          <View style={styles.settingContent}>
            <Text style={styles.settingLabel}>Data Retention</Text>
            <Text style={styles.settingValue}>{business?.settings.privacy.dataRetention} days</Text>
          </View>
        </View>
        
        <View style={styles.settingItem}>
          <View style={styles.settingContent}>
            <Text style={styles.settingLabel}>Share Analytics</Text>
            <Switch
              value={business?.settings.privacy.shareAnalytics || false}
              onValueChange={() => {}}
              trackColor={{ false: '#e0e0e0', true: '#007AFF' }}
              thumbColor="#ffffff"
            />
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notifications</Text>
        
        <View style={styles.settingItem}>
          <View style={styles.settingContent}>
            <Text style={styles.settingLabel}>Email Notifications</Text>
            <Switch
              value={business?.settings.notifications.email || false}
              onValueChange={() => {}}
              trackColor={{ false: '#e0e0e0', true: '#007AFF' }}
              thumbColor="#ffffff"
            />
          </View>
        </View>
        
        <View style={styles.settingItem}>
          <View style={styles.settingContent}>
            <Text style={styles.settingLabel}>Push Notifications</Text>
            <Switch
              value={business?.settings.notifications.push || false}
              onValueChange={() => {}}
              trackColor={{ false: '#e0e0e0', true: '#007AFF' }}
              thumbColor="#ffffff"
            />
          </View>
        </View>
        
        <View style={styles.settingItem}>
          <View style={styles.settingContent}>
            <Text style={styles.settingLabel}>Voice Notifications</Text>
            <Switch
              value={business?.settings.notifications.voice || false}
              onValueChange={() => {}}
              trackColor={{ false: '#e0e0e0', true: '#007AFF' }}
              thumbColor="#ffffff"
            />
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.bottomPadding} />

      {/* Language Selection Modal */}
      <Modal
        visible={showLanguageModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Language</Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowLanguageModal(false)}
            >
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.modalContent}>
            {[
              { key: 'en', label: 'English', nativeLabel: 'English' },
              { key: 'hi', label: 'हिन्दी', nativeLabel: 'Hindi' },
              { key: 'pa', label: 'ਪੰਜਾਬੀ', nativeLabel: 'Punjabi' },
            ].map((lang) => (
              <TouchableOpacity
                key={lang.key}
                style={[
                  styles.languageOption,
                  currentLanguage === lang.key && styles.languageOptionActive,
                ]}
                onPress={() => handleLanguageChange(lang.key as 'en' | 'hi' | 'pa')}
              >
                <Text style={[
                  styles.languageOptionText,
                  currentLanguage === lang.key && styles.languageOptionTextActive,
                ]}>
                  {lang.label} ({lang.nativeLabel})
                </Text>
                {currentLanguage === lang.key && (
                  <Text style={styles.checkmark}>✓</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      {/* Profile Edit Modal */}
      <Modal
        visible={showProfileModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Edit Profile</Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowProfileModal(false)}
            >
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.modalContent}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Full Name</Text>
              <TextInput
                style={styles.textInput}
                value={profileData.name}
                onChangeText={(text) => setProfileData({ ...profileData, name: text })}
                placeholder="Enter your full name"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Language</Text>
              <View style={styles.languageSelector}>
                {[
                  { key: 'en', label: 'English' },
                  { key: 'hi', label: 'हिन्दी' },
                  { key: 'pa', label: 'ਪੰਜਾਬੀ' },
                ].map((lang) => (
                  <TouchableOpacity
                    key={lang.key}
                    style={[
                      styles.languageButton,
                      profileData.language === lang.key && styles.languageButtonActive,
                    ]}
                    onPress={() => setProfileData({ ...profileData, language: lang.key as 'en' | 'hi' | 'pa' })}
                  >
                    <Text style={[
                      styles.languageButtonText,
                      profileData.language === lang.key && styles.languageButtonTextActive,
                    ]}>
                      {lang.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          <View style={styles.modalFooter}>
            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleProfileUpdate}
            >
              <Text style={styles.saveButtonText}>Save Changes</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  section: {
    backgroundColor: '#ffffff',
    marginBottom: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingContent: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    color: '#1a1a1a',
    marginBottom: 2,
  },
  settingValue: {
    fontSize: 14,
    color: '#666666',
  },
  settingSubtext: {
    fontSize: 12,
    color: '#999999',
  },
  chevron: {
    fontSize: 18,
    color: '#999999',
  },
  logoutButton: {
    backgroundColor: '#FF3B30',
    marginHorizontal: 20,
    marginVertical: 20,
    paddingVertical: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  logoutButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  bottomPadding: {
    height: 40,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  closeButton: {
    padding: 8,
  },
  closeButtonText: {
    fontSize: 18,
    color: '#666666',
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  languageOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  languageOptionActive: {
    backgroundColor: '#f8f9fa',
  },
  languageOptionText: {
    fontSize: 16,
    color: '#1a1a1a',
  },
  languageOptionTextActive: {
    color: '#007AFF',
    fontWeight: '600',
  },
  checkmark: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: 'bold',
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1a1a1a',
    backgroundColor: '#f8f9fa',
  },
  languageSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  languageButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
    marginHorizontal: 4,
    backgroundColor: '#f0f0f0',
  },
  languageButtonActive: {
    backgroundColor: '#007AFF',
  },
  languageButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666666',
  },
  languageButtonTextActive: {
    color: '#ffffff',
  },
  modalFooter: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  saveButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default SettingsScreen;

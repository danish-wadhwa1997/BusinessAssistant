import { Platform } from 'react-native';
import CryptoJS from 'crypto-js';

// Simple crypto implementation for demo purposes
// In production, use proper cryptographic libraries

export const generateSecureToken = (): string => {
  const timestamp = Date.now().toString();
  const randomBytes = Math.random().toString(36).substring(2);
  const combined = timestamp + randomBytes;
  
  return CryptoJS.SHA256(combined).toString().substring(0, 32);
};

export const hashPassword = async (password: string): Promise<string> => {
  // Simple hash for demo - use proper bcrypt in production
  const salt = generateSecureToken().substring(0, 16);
  const hash = CryptoJS.SHA256(password + salt).toString();
  return salt + ':' + hash;
};

export const verifyPassword = async (password: string, hashedPassword: string): Promise<boolean> => {
  try {
    const [salt, hash] = hashedPassword.split(':');
    const testHash = CryptoJS.SHA256(password + salt).toString();
    return hash === testHash;
  } catch (error) {
    return false;
  }
};

export const encryptData = (data: string, key: string): string => {
  return CryptoJS.AES.encrypt(data, key).toString();
};

export const decryptData = (encryptedData: string, key: string): string => {
  const bytes = CryptoJS.AES.decrypt(encryptedData, key);
  return bytes.toString(CryptoJS.enc.Utf8);
};

export const generateBusinessKey = (businessId: string): string => {
  return CryptoJS.SHA256(businessId + 'business_key').toString();
};

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePassword = (password: string): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  if (password.length < 6) {
    errors.push('Password must be at least 6 characters long');
  }
  
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  
  if (!/\d/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const sanitizeInput = (input: string): string => {
  return input.trim().replace(/[<>]/g, '');
};

export const generateSessionId = (): string => {
  return generateSecureToken() + '_' + Date.now();
};

export const isTokenExpired = (expiresAt: string): boolean => {
  return new Date(expiresAt) <= new Date();
};

export const createSecureStorageKey = (userId: string, businessId: string, dataType: string): string => {
  return CryptoJS.SHA256(userId + businessId + dataType).toString();
};

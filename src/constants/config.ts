// App Configuration Constants

export const APP_CONFIG = {
  // App Information
  APP_NAME: 'Business Assistant',
  APP_VERSION: '1.0.0',
  
  // Supported Languages
  SUPPORTED_LANGUAGES: [
    { code: 'en', name: 'English', nativeName: 'English' },
    { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
    { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ' },
  ] as const,
  
  // Default Settings
  DEFAULT_LANGUAGE: 'en' as const,
  DEFAULT_CURRENCY: 'USD',
  DEFAULT_TIMEZONE: 'UTC',
  
  // Voice Settings
  VOICE_CONFIG: {
    DEFAULT_SPEED: 1.0,
    DEFAULT_PITCH: 1.0,
    WAKE_WORD: 'Hey Assistant',
    SUPPORTED_LANGUAGES: ['en', 'hi', 'pa'],
  },
  
  // Business Types
  BUSINESS_TYPES: [
    { key: 'retail', label: 'Retail' },
    { key: 'service', label: 'Service' },
    { key: 'manufacturing', label: 'Manufacturing' },
    { key: 'online', label: 'Online' },
    { key: 'hybrid', label: 'Hybrid' },
  ] as const,
  
  // Cash Flow Categories
  CASH_FLOW_CATEGORIES: {
    INCOME: [
      'Sales Revenue',
      'Service Income',
      'Investment',
      'Other Income',
    ],
    EXPENSE: [
      'Rent',
      'Utilities',
      'Salaries',
      'Marketing',
      'Equipment',
      'Supplies',
      'Other Expenses',
    ],
  },
  
  // Chart Colors
  CHART_COLORS: {
    PRIMARY: '#007AFF',
    SUCCESS: '#34C759',
    WARNING: '#FF9500',
    ERROR: '#FF3B30',
    PURPLE: '#AF52DE',
    GRAY: '#8E8E93',
  },
  
  // Data Limits
  DATA_LIMITS: {
    MAX_CHAT_MESSAGE_LENGTH: 500,
    MAX_CASH_FLOW_DESCRIPTION: 200,
    MAX_STRATEGY_DESCRIPTION: 1000,
    CHAT_HISTORY_LIMIT: 1000,
  },
  
  // Storage Keys
  STORAGE_KEYS: {
    USER_DATA: 'user_data',
    BUSINESS_DATA: 'business_data',
    VOICE_CONFIG: 'voice_config',
    CHAT_HISTORY: 'chat_history',
    CASH_FLOW_DATA: 'cash_flow_data',
    STRATEGIES_DATA: 'strategies_data',
  },
  
  // API Configuration (for future backend integration)
  API_CONFIG: {
    BASE_URL: 'https://api.businessassistant.com',
    TIMEOUT: 30000,
    RETRY_ATTEMPTS: 3,
  },
  
  // Feature Flags
  FEATURES: {
    VOICE_COMMANDS: true,
    MULTI_LANGUAGE: true,
    BUSINESS_ANALYTICS: true,
    AI_CHAT: true,
    CASH_FLOW_TRACKING: true,
    STRATEGY_MANAGEMENT: true,
    LOCK_SCREEN_VOICE: false, // Requires additional native implementation
  },
  
  // Privacy Settings
  PRIVACY: {
    DEFAULT_DATA_RETENTION_DAYS: 365,
    DEFAULT_SHARE_ANALYTICS: false,
    ENCRYPT_LOCAL_DATA: true,
  },
  
  // Notification Settings
  NOTIFICATIONS: {
    DEFAULT_EMAIL: true,
    DEFAULT_PUSH: true,
    DEFAULT_VOICE: true,
  },
};

export const VOICE_COMMANDS = {
  NAVIGATION: [
    'go to dashboard',
    'open cash flow',
    'show analytics',
    'start chat',
    'open settings',
  ],
  BUSINESS: [
    'add income',
    'add expense',
    'show revenue',
    'check profit',
    'create strategy',
  ],
  GENERAL: [
    'help',
    'what can you do',
    'change language',
    'speak in hindi',
    'speak in punjabi',
  ],
};

export const AI_RESPONSES = {
  GREETINGS: {
    en: [
      "Hello! I'm your business assistant. How can I help you today?",
      "Hi there! Ready to grow your business together?",
      "Welcome! I'm here to help with your business needs.",
    ],
    hi: [
      "नमस्ते! मैं आपका व्यापार सहायक हूं। आज मैं आपकी कैसे मदद कर सकता हूं?",
      "हैलो! क्या आप अपने व्यापार को बढ़ाने के लिए तैयार हैं?",
      "स्वागत है! मैं आपकी व्यापारिक जरूरतों में मदद के लिए यहां हूं।",
    ],
    pa: [
      "ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਤੁਹਾਡਾ ਵਪਾਰ ਸਹਾਇਕ ਹਾਂ। ਅੱਜ ਮੈਂ ਤੁਹਾਡੀ ਕਿਵੇਂ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ?",
      "ਹੈਲੋ! ਕੀ ਤੁਸੀਂ ਆਪਣੇ ਵਪਾਰ ਨੂੰ ਵਧਾਉਣ ਲਈ ਤਿਆਰ ਹੋ?",
      "ਜੀ ਆਇਆਂ ਨੂੰ! ਮੈਂ ਤੁਹਾਡੀਆਂ ਵਪਾਰਕ ਜ਼ਰੂਰਤਾਂ ਵਿੱਚ ਮਦਦ ਲਈ ਇੱਥੇ ਹਾਂ।",
    ],
  },
  BUSINESS_ADVICE: {
    en: [
      "Based on your business data, I recommend focusing on revenue optimization.",
      "Your cash flow looks healthy. Consider investing in growth opportunities.",
      "I notice some areas where we can improve efficiency and reduce costs.",
    ],
    hi: [
      "आपके व्यापार डेटा के आधार पर, मैं राजस्व अनुकूलन पर ध्यान केंद्रित करने की सलाह देता हूं।",
      "आपका नकदी प्रवाह स्वस्थ लग रहा है। विकास के अवसरों में निवेश पर विचार करें।",
      "मैं कुछ क्षेत्रों को नोटिस करता हूं जहां हम दक्षता में सुधार और लागत कम कर सकते हैं।",
    ],
    pa: [
      "ਤੁਹਾਡੇ ਵਪਾਰ ਡੇਟਾ ਦੇ ਆਧਾਰ 'ਤੇ, ਮੈਂ ਰਾਜਸਵ ਆਪਟੀਮਾਈਜੇਸ਼ਨ 'ਤੇ ਧਿਆਨ ਕੇਂਦਰਿਤ ਕਰਨ ਦੀ ਸਿਫਾਰਸ਼ ਕਰਦਾ ਹਾਂ।",
      "ਤੁਹਾਡਾ ਕੈਸ਼ ਫਲੋ ਸਿਹਤਮੰਦ ਲੱਗ ਰਿਹਾ ਹੈ। ਵਿਕਾਸ ਦੇ ਮੌਕਿਆਂ ਵਿੱਚ ਨਿਵੇਸ਼ ਬਾਰੇ ਸੋਚੋ।",
      "ਮੈਂ ਕੁਝ ਖੇਤਰਾਂ ਨੂੰ ਨੋਟਿਸ ਕਰਦਾ ਹਾਂ ਜਿੱਥੇ ਅਸੀਂ ਕੁਸ਼ਲਤਾ ਵਿੱਚ ਸੁਧਾਰ ਅਤੇ ਲਾਗਤ ਘਟਾ ਸਕਦੇ ਹਾਂ।",
    ],
  },
};

export default APP_CONFIG;

# Business Assistant - AI-Powered Business Management App

A comprehensive React Native application that serves as your personal business assistant, helping you manage cash flow, strategies, and business growth with AI-powered insights and multilingual voice support.

## Features

### 🎯 Core Business Features
- **Cash Flow Management**: Track income and expenses with detailed categorization
- **Business Analytics**: Visual charts and insights for business performance
- **AI-Powered Chat**: Conversational AI assistant for business advice and mentoring
- **Multi-language Support**: English, Hindi (हिन्दी), and Punjabi (ਪੰਜਾਬੀ)
- **Voice Commands**: Hands-free interaction with voice recognition and speech synthesis

### 🔐 Security & Multi-User Support
- **Business Isolation**: Each business has secure, isolated data storage
- **Multi-user Authentication**: Support for multiple users per business
- **Role-based Access**: Owner, Manager, and Employee roles
- **Data Privacy**: Configurable data retention and privacy settings

### 🎤 Voice Features
- **Voice Recognition**: Speak commands in English, Hindi, or Punjabi
- **Speech Synthesis**: AI responses in your preferred language
- **Wake Word Detection**: "Hey Assistant" activation (like Siri/Google)
- **Lock Screen Integration**: Voice commands from lock screen

### 📊 Business Intelligence
- **Real-time Metrics**: Revenue, expenses, profit margins
- **Visual Analytics**: Charts and graphs for business insights
- **AI Insights**: Personalized business recommendations
- **Period Analysis**: Weekly, monthly, quarterly, and yearly reports

## Technology Stack

- **React Native 0.81.4** with TypeScript
- **React Navigation** for screen navigation
- **React Native Paper** for UI components
- **AsyncStorage** for local data persistence
- **React Native Voice** for speech recognition
- **React Native TTS** for text-to-speech
- **React Native Chart Kit** for data visualization
- **React Native Vector Icons** for icons

## Installation & Setup

### Prerequisites
- Node.js (v20.19.4 or higher)
- React Native CLI
- Android Studio (for Android development)
- Xcode (for iOS development, macOS only)

### Installation Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd BusinessAssistant
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **iOS Setup** (macOS only)
   ```bash
   cd ios
   bundle install
   bundle exec pod install
   cd ..
   ```

4. **Android Setup**
   - Open Android Studio
   - Install Android SDK and build tools
   - Configure Android emulator or connect physical device

### Running the App

#### iOS
```bash
npx react-native run-ios
```

#### Android
```bash
npx react-native run-android
```

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── auth/           # Authentication components
│   ├── business/       # Business-related components
│   ├── chat/           # Chat interface components
│   ├── voice/          # Voice interaction components
│   └── common/         # Common/shared components
├── screens/            # Screen components
│   ├── auth/           # Login, Register screens
│   ├── business/       # Cash flow, Analytics screens
│   ├── chat/           # Chat interface screen
│   ├── dashboard/      # Main dashboard screen
│   └── settings/       # Settings screen
├── services/           # Business logic services
│   ├── auth/           # Authentication service
│   ├── voice/          # Voice recognition service
│   ├── business/       # Business data service
│   └── ai/             # AI integration service
├── contexts/           # React contexts for state management
├── types/              # TypeScript type definitions
├── hooks/              # Custom React hooks
└── constants/           # App constants and configuration
```

## Key Features Implementation

### 1. Multi-language Voice Support
- Voice recognition in English, Hindi, and Punjabi
- Speech synthesis in user's preferred language
- Context-aware language switching

### 2. Business Data Isolation
- Each business has separate data storage
- User roles and permissions
- Secure data encryption

### 3. AI-Powered Business Assistant
- Conversational AI for business advice
- Context-aware responses
- Business strategy recommendations

### 4. Cash Flow Management
- Income and expense tracking
- Category-based organization
- Visual analytics and reporting

## Configuration

### Voice Settings
- Language selection (EN/HI/PA)
- Voice speed and pitch adjustment
- Wake word configuration
- Background voice detection

### Business Settings
- Currency and timezone
- Notification preferences
- Data retention policies
- Privacy settings

## Development

### Adding New Features
1. Create components in appropriate directories
2. Add TypeScript types in `src/types/`
3. Implement business logic in `src/services/`
4. Update navigation in `App.tsx`

### Testing
```bash
npm test
```

### Building for Production

#### iOS
```bash
npx react-native run-ios --configuration Release
```

#### Android
```bash
npx react-native run-android --variant=release
```

## Permissions

The app requires the following permissions:

### iOS
- Microphone access for voice recognition
- Speech recognition permission
- Background app refresh for voice detection

### Android
- RECORD_AUDIO for voice input
- WRITE_EXTERNAL_STORAGE for data storage
- INTERNET for AI services

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

## Roadmap

### Upcoming Features
- [ ] Advanced AI integration (OpenAI/Claude)
- [ ] Real-time collaboration
- [ ] Advanced analytics and forecasting
- [ ] Integration with accounting software
- [ ] Mobile app store deployment
- [ ] Web dashboard companion
- [ ] Advanced voice commands
- [ ] Business strategy templates
- [ ] Market analysis integration

---

**Built with ❤️ for modern business owners**
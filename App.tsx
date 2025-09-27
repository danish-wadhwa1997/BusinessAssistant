import React, { useEffect } from 'react';
import { StatusBar, StyleSheet, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { Provider as PaperProvider } from 'react-native-paper';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

// Contexts
import { AuthProvider } from './src/contexts/AuthContext';
import { VoiceProvider } from './src/contexts/VoiceContext';
import { BusinessProvider } from './src/contexts/BusinessContext';

// Screens
import SplashScreen from './src/screens/SplashScreen';
import LoginScreen from './src/screens/auth/LoginScreen';
import RegisterScreen from './src/screens/auth/RegisterScreen';
import DashboardScreen from './src/screens/dashboard/DashboardScreen';
import ChatScreen from './src/screens/chat/ChatScreen';
import BusinessAnalyticsScreen from './src/screens/business/BusinessAnalyticsScreen';
import CashFlowScreen from './src/screens/business/CashFlowScreen';
import SettingsScreen from './src/screens/settings/SettingsScreen';
import UserProfileScreen from './src/screens/profile/UserProfileScreen';

// Services
import { initializeVoiceService } from './src/services/voice/VoiceService';
import { initializeAuthService } from './src/services/auth/AuthService';

// Types
import { RootStackParamList } from './src/types/navigation';

const Stack = createStackNavigator<RootStackParamList>();

function App(): React.JSX.Element {
  const isDarkMode = useColorScheme() === 'dark';

  useEffect(() => {
    // Initialize services
    initializeVoiceService();
    initializeAuthService();
  }, []);

  return (
    <GestureHandlerRootView style={styles.container}>
      <SafeAreaProvider>
        <PaperProvider>
          <AuthProvider>
            <BusinessProvider>
              <VoiceProvider>
                <NavigationContainer>
                  <StatusBar 
                    barStyle={isDarkMode ? 'light-content' : 'dark-content'} 
                    backgroundColor={isDarkMode ? '#1a1a1a' : '#ffffff'}
                  />
                  <Stack.Navigator
                    initialRouteName="Splash"
                    screenOptions={{
                      headerShown: false,
                      gestureEnabled: true,
                      cardStyleInterpolator: ({ current, layouts }) => {
                        return {
                          cardStyle: {
                            transform: [
                              {
                                translateX: current.progress.interpolate({
                                  inputRange: [0, 1],
                                  outputRange: [layouts.screen.width, 0],
                                }),
                              },
                            ],
                          },
                        };
                      },
                    }}
                  >
                    <Stack.Screen name="Splash" component={SplashScreen} />
                    <Stack.Screen name="Login" component={LoginScreen} />
                    <Stack.Screen name="Register" component={RegisterScreen} />
                    <Stack.Screen name="Dashboard" component={DashboardScreen} />
                    <Stack.Screen name="Chat" component={ChatScreen} />
                    <Stack.Screen name="BusinessAnalytics" component={BusinessAnalyticsScreen} />
                    <Stack.Screen name="CashFlow" component={CashFlowScreen} />
                    <Stack.Screen name="Settings" component={SettingsScreen} />
                    <Stack.Screen name="UserProfile" component={UserProfileScreen} />
                  </Stack.Navigator>
                </NavigationContainer>
              </VoiceProvider>
            </BusinessProvider>
          </AuthProvider>
        </PaperProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;
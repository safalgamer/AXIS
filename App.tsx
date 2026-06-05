import React, { useEffect, useRef, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View, StyleSheet, Animated, Dimensions } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import LaunchScreen from './src/screens/LaunchScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import MainTabs from './src/navigation/MainTabs';
import { AxisFloatingBubble } from './src/components/FloatingBubble/AxisFloatingBubble';

import { RootStackParamList, OnboardingData } from './src/types';
import { useAxisStore } from './src/store/axisStore';
import {
  initDatabase,
  saveUserProfile,
  isOnboarded,
  getUserProfile,
} from './src/services/database';
import { buildPersonalityPrompt } from './src/personality';
import { speak, stopSpeaking } from './src/services/voice';

const Stack = createNativeStackNavigator<RootStackParamList>();

const DarkTheme = {
  ...DefaultTheme,
  dark: true,
  colors: {
    ...DefaultTheme.colors,
    primary: '#00D9FF',
    background: '#0a0a0f',
    card: '#0a0a0f',
    text: '#FFFFFF',
    border: 'rgba(255,255,255,0.06)',
    notification: '#00D9FF',
  },
};

export default function App() {
  const {
    orbState,
    setOrbState,
    isGuardianMode,
    activateGuardian,
    deactivateGuardian,
    userName,
    setUserName,
    interactionMode,
    setInteractionMode,
    hasOnboarded,
    setHasOnboarded,
    isActive,
    setIsActive,
    setCurrentMood,
    setLastAxisMessage,
  } = useAxisStore();

  const [isLoading, setIsLoading] = useState(true);
  const [navigationReady, setNavigationReady] = useState(false);
  const navigationRef = useRef<any>(null);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      await initDatabase();

      // Start screen time tracking
      const { startScreenTimeTracking } = require('./src/services/screenTimeTracker');
      startScreenTimeTracking();

      // Start step counter
      const { initStepCounter } = require('./src/services/stepCounter');
      await initStepCounter();

      const onboarded = await isOnboarded();
      setHasOnboarded(onboarded);

      // Start the floating overlay that stays on screen
      const { showOverlay, canDrawOverlays } = require('./src/native/overlayBridge');
      const hasPermission = await canDrawOverlays();
      if (hasPermission) {
        showOverlay();
      }

      if (onboarded) {
        const profile = await getUserProfile();
        if (profile) {
          setUserName(profile.name);
          setInteractionMode(profile.interaction_mode || 'chat');
        }
      }
    } catch (error) {
      console.log('Init error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleModeSelected = (mode: 'voice' | 'chat') => {
    setInteractionMode(mode);
  };

  const handleOnboardingComplete = async (data: OnboardingData) => {
    try {
      await saveUserProfile({
        name: data.name,
        age: data.age ? parseInt(data.age) : undefined,
        interactionMode: interactionMode,
      });

      // Seed initial data so UI isn't empty
      const { seedInitialData } = require('./src/services/seedData');
      await seedInitialData(data.name);

      setUserName(data.name);
      setHasOnboarded(true);
      setIsActive(true);

      // AXIS speaks its first words
      if (interactionMode === 'voice') {
        setTimeout(() => {
          speak(`Hey ${data.name}. I'm AXIS. I'm awake now. And I'm not going anywhere.`);
        }, 1000);
      }
    } catch (error) {
      console.log('Onboarding save error:', error);
    }
  };

  const handleOrbTap = () => {
    if (navigationRef.current) {
      navigationRef.current.navigate('Main', { screen: 'Chat' });
    }
  };

  const handleOrbLongPress = () => {
    if (isGuardianMode) {
      deactivateGuardian();
      setOrbState('idle');
    } else {
      activateGuardian();
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Animated.View style={styles.loadingOrb}>
          <View style={styles.loadingOrbCore} />
        </Animated.View>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <NavigationContainer
        ref={navigationRef}
        theme={DarkTheme}
        onReady={() => setNavigationReady(true)}
      >
        <StatusBar style="light" backgroundColor="#0a0a0f" />

        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {!hasOnboarded ? (
            <>
              <Stack.Screen name="Launch">
                {({ navigation }) => (
                  <LaunchScreen
                    onModeSelected={(mode) => {
                      handleModeSelected(mode);
                      navigation.navigate('Onboarding');
                    }}
                    onNeedOnboarding={() => navigation.navigate('Onboarding')}
                  />
                )}
              </Stack.Screen>
              <Stack.Screen name="Onboarding">
                {() => <OnboardingScreen onComplete={handleOnboardingComplete} />}
              </Stack.Screen>
            </>
          ) : (
            <Stack.Screen name="Main">
              {() => (
                <View style={styles.mainContainer}>
                  <MainTabs />
                  <AxisFloatingBubble
                    state={orbState}
                    onTap={handleOrbTap}
                    onLongPress={handleOrbLongPress}
                    visible={!isGuardianMode}
                  />
                </View>
              )}
            </Stack.Screen>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#0a0a0f',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingOrb: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(0, 217, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#00D9FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 25,
    elevation: 20,
  },
  loadingOrbCore: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#00D9FF',
  },
  mainContainer: {
    flex: 1,
  },
});

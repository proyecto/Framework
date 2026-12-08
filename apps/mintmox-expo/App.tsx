import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Image, Platform, Text, View } from 'react-native';
import {
  SafeAreaProvider,
  SafeAreaView,
  initialWindowMetrics
} from 'react-native-safe-area-context';
import { FrameworkProvider } from '@framework/react';
import {
  FrameworkThemeProvider,
  LIGHT_THEME,
  useFrameworkTheme,
  type ThemeScheme
} from '@framework/ui';
import { createMintMoxExpoController } from './src/bootstrap';
import {
  GOOGLE_FONT_FAMILIES,
  renderGoogleMaterialIcon,
  useGoogleDesignFonts
} from './src/googleDesignSystem';
import { MintMoxScreen } from './src/MintMoxScreen';
import { APP_ID } from './src/mvc';

const WEB_FALLBACK_METRICS = {
  frame: { x: 0, y: 0, width: 0, height: 0 },
  insets: { top: 0, right: 0, bottom: 0, left: 0 }
};

const MINTMOX_LOGO = require('./assets/mintmox-logo.png');

void SplashScreen.preventAutoHideAsync().catch(() => {});

const THEME_STORAGE_KEY = 'mintmox_theme_preference';
const LANGUAGE_STORAGE_KEY = 'mintmox_language_preference';

function getStoredThemePreference(): ThemeScheme {
  try {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved && ['light', 'dark', 'crimson', 'obsidian', 'system'].includes(saved)) {
        return saved as ThemeScheme;
      }
    }
  } catch {}
  return 'system';
}

function getStoredLanguagePreference(): 'es' | 'en' {
  try {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (saved === 'es' || saved === 'en') {
        return saved;
      }
    }
  } catch {}
  return 'es';
}

function MintMoxAppShell({
  controller,
  themePreference,
  onThemePreferenceChange,
  languagePreference,
  onLanguagePreferenceChange
}: {
  controller: ReturnType<typeof createMintMoxExpoController>;
  themePreference: ThemeScheme;
  onThemePreferenceChange: (next: ThemeScheme) => void;
  languagePreference: 'es' | 'en';
  onLanguagePreferenceChange: (next: 'es' | 'en') => void;
}) {
  const theme = useFrameworkTheme();

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      edges={['top', 'bottom']}
    >
      <StatusBar style={theme.scheme === 'dark' ? 'light' : 'dark'} />
      <MintMoxScreen
        controller={controller}
        themePreference={themePreference}
        onThemePreferenceChange={onThemePreferenceChange}
        languagePreference={languagePreference}
        onLanguagePreferenceChange={onLanguagePreferenceChange}
      />
    </SafeAreaView>
  );
}

export default function App() {
  const [themePreference, setThemePreference] = useState<ThemeScheme>(getStoredThemePreference);
  const [languagePreference, setLanguagePreference] = useState<'es' | 'en'>(getStoredLanguagePreference);
  const { ready: fontsReady } = useGoogleDesignFonts();

  const handleThemeChange = (next: ThemeScheme) => {
    setThemePreference(next);
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      }
    } catch {}
  };

  const handleLanguageChange = (next: 'es' | 'en') => {
    setLanguagePreference(next);
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
      }
    } catch {}
  };

  const controller = useMemo(
    () => createMintMoxExpoController(),
    []
  );

  useEffect(() => {
    return () => {
      controller.dispose();
    };
  }, [controller]);

  useEffect(() => {
    if (fontsReady) {
      void SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsReady]);

  if (!fontsReady) {
    if (Platform.OS === 'web') {
      return (
        <SafeAreaProvider initialMetrics={initialWindowMetrics ?? WEB_FALLBACK_METRICS}>
          <View
            style={{
              flex: 1,
              backgroundColor: '#1D2023',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 16
            }}
          >
            <Image
              source={MINTMOX_LOGO}
              style={{ width: 140, height: 140, resizeMode: 'contain' }}
            />
            <ActivityIndicator size="small" color="#10B981" />
            <Text
              style={{
                color: '#9CA3AF',
                fontSize: 14,
                letterSpacing: 0.5
              }}
            >
              Iniciando MintMox...
            </Text>
          </View>
        </SafeAreaProvider>
      );
    }
    return null;
  }

  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics ?? WEB_FALLBACK_METRICS}>
      <FrameworkProvider
        environment={{
          appId: APP_ID,
          appName: 'MintMox',
          platformName: Platform.OS === 'web' ? 'Expo Web' : 'Expo Android'
        }}
      >
        <FrameworkThemeProvider
          preference={themePreference}
          onPreferenceChange={handleThemeChange}
          fontFamilies={GOOGLE_FONT_FAMILIES}
          iconRenderer={renderGoogleMaterialIcon}
        >
          <MintMoxAppShell
            controller={controller}
            themePreference={themePreference}
            onThemePreferenceChange={handleThemeChange}
            languagePreference={languagePreference}
            onLanguagePreferenceChange={handleLanguageChange}
          />
        </FrameworkThemeProvider>
      </FrameworkProvider>
    </SafeAreaProvider>
  );
}


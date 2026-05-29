import { Stack, useRouter, useSegments } from 'expo-router';
import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useAuth, AuthProvider } from '../src/context/AuthContext';
import { ThemeProvider, useTheme } from '../src/context/ThemeContext';
import { setApiBase } from '../src/services/database';

function RootStack() {
  const { isLoading, isAuthenticated } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const { theme } = useTheme();

  useEffect(() => {
    if (isLoading) return;

    const inLogin = String(segments[0] ?? '') === 'login';

    if (!isAuthenticated && !inLogin) {
      router.replace('/login' as any);
      return;
    }

    if (isAuthenticated && inLogin) {
      router.replace('/(tabs)');
    }
  }, [isLoading, isAuthenticated, segments, router]);

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: theme.background,
        }}
      >
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  return (
    <Stack
      // Aplicamos el tema a las cabeceras generales (fondo y flecha/texto)
      screenOptions={{
        headerStyle: { backgroundColor: theme.card },
        headerTintColor: theme.text,
      }}
    >
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

      <Stack.Screen name="match/[id]" options={{ title: 'Partido' }} />
      <Stack.Screen name="player/[id]" options={{ title: 'Jugador' }} />
      <Stack.Screen name="upload-video/[id]" options={{ title: 'Subir Vídeo' }} />
    </Stack>
  );
}
export default function RootLayout() {
  useEffect(() => {

    const apiUrl = (global as any).__API_BASE_URL || 'https://tactiq-tfg-api.onrender.com';
    setApiBase(apiUrl);
    console.log(`[APP INIT] API configured to: ${apiUrl}`);
  }, []);

  return (
    <ThemeProvider>
      <AuthProvider>
        <RootStack />
      </AuthProvider>
    </ThemeProvider>
  );
}
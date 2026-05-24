import { Stack } from 'expo-router';
import React, { useEffect } from 'react';
import { ThemeProvider, useTheme } from '../src/context/ThemeContext';
import { setApiBase } from '../src/services/database';

function RootStack() {
  const { theme } = useTheme();

  return (
    <Stack
      // Aplicamos el tema a las cabeceras generales (fondo y flecha/texto)
      screenOptions={{
        headerStyle: { backgroundColor: theme.card },
        headerTintColor: theme.text,
      }}
    >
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
      <RootStack />
    </ThemeProvider>
  );
}
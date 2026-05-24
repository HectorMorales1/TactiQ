import AsyncStorage from '@react-native-async-storage/async-storage'; // Importamos la memoria
import React, { createContext, useContext, useEffect, useState } from 'react';

export const lightColors = {
  background: '#F3F4F6',
  card: '#FFFFFF',
  text: '#111827', 
  textSecondary: '#6B7280',
  border: '#E5E7EB',
  primary: '#2563EB', 
  error: '#DC2626', 
};

export const darkColors = {
  background: '#121212',
  card: '#1F2937', 
  text: '#F9FAFB', 
  textSecondary: '#9CA3AF', 
  border: '#374151',
  primary: '#3B82F6',
  error: '#EF4444',
};

const ThemeContext = createContext<any>(null);

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const loadTheme = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem('@dark_mode');
        if (savedTheme !== null) {
          setIsDarkMode(JSON.parse(savedTheme));
        }
      } catch (error) {
        console.error("Error cargando el tema:", error);
      } finally {
        setIsLoaded(true);
      }
    };
    loadTheme();
  }, []);

  //  cambiar el tema y persistirlo
  const toggleTheme = async () => {
    try {
      const newMode = !isDarkMode;
      setIsDarkMode(newMode);
      // Guardamos la preferencia en AsyncStorage para que se mantenga al reiniciar la app
      await AsyncStorage.setItem('@dark_mode', JSON.stringify(newMode));
    } catch (error) {
      console.error("Error guardando el tema:", error);
    }
  };

  const theme = isDarkMode ? darkColors : lightColors;

  // Si aún no hemos leído la memoria, no renderizamos nada para evitar que la pantalla salga blanca y de repente se ponga negra.
  if (!isLoaded) return null; 

  return (
    <ThemeContext.Provider value={{ isDarkMode, toggleTheme, theme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
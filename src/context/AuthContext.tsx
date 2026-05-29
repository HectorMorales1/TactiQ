import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { login as apiLogin, type LoginUser } from '../services/database';

type AuthContextType = {
  user: LoginUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (correo: string, contrasena: string) => Promise<boolean>;
  logout: () => Promise<void>;
};

const AUTH_USER_KEY = '@tactiq.auth.user';
const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<LoginUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadSession = async () => {
      try {
        const raw = await AsyncStorage.getItem(AUTH_USER_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw) as LoginUser;
        if (parsed?.idUsuario) {
          setUser(parsed);
        }
      } catch (error) {
        console.warn('Error restoring auth session', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadSession();
  }, []);

  const login = async (correo: string, contrasena: string) => {
    const authenticatedUser = await apiLogin(correo.trim(), contrasena);
    if (!authenticatedUser) return false;

    setUser(authenticatedUser);
    await AsyncStorage.setItem(AUTH_USER_KEY, JSON.stringify(authenticatedUser));
    return true;
  };

  const logout = async () => {
    setUser(null);
    await AsyncStorage.removeItem(AUTH_USER_KEY);
  };

  const value = useMemo<AuthContextType>(
    () => ({
      user,
      isLoading,
      isAuthenticated: !!user,
      login,
      logout,
    }),
    [user, isLoading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}

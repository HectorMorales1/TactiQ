import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useTheme } from '../src/context/ThemeContext';
import { useAuth } from '../src/context/AuthContext';

const ALLOWED_USERS = [
  { nombre: 'admin', correo: 'admin@tactiq.com' },
  { nombre: 'entrenador', correo: 'entrenador@bmzaragoza.es' },
  { nombre: 'analista', correo: 'analista@bmzaragoza.es' },
];

export default function LoginScreen() {
  const { theme } = useTheme();
  const { login } = useAuth();

  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const allowedEmails = useMemo(() => ALLOWED_USERS.map((user) => user.correo), []);

  const handleLogin = async () => {
    const normalizedEmail = correo.trim().toLowerCase();

    setError(null);

    if (!normalizedEmail || !contrasena) {
      setError('Introduce correo y contraseña.');
      return;
    }

    if (!allowedEmails.includes(normalizedEmail)) {
      setError('Solo pueden iniciar sesión los 3 usuarios predefinidos.');
      return;
    }

    setIsSubmitting(true);
    try {
      const ok = await login(normalizedEmail, contrasena);
      if (!ok) {
        setError('Credenciales inválidas.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]}>TACTIQ</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>Iniciar sesión</Text>
        </View>

        <View style={[styles.formCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.label, { color: theme.textSecondary }]}>Correo</Text>
          <TextInput
            style={[
              styles.input,
              {
                color: theme.text,
                borderColor: theme.border,
                backgroundColor: theme.background,
              },
            ]}
            value={correo}
            onChangeText={setCorreo}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="tu correo"
            placeholderTextColor={theme.textSecondary}
          />

          <Text style={[styles.label, { color: theme.textSecondary }]}>Contraseña</Text>
          <TextInput
            style={[
              styles.input,
              {
                color: theme.text,
                borderColor: theme.border,
                backgroundColor: theme.background,
              },
            ]}
            value={contrasena}
            onChangeText={setContrasena}
            secureTextEntry
            placeholder="tu contraseña"
            placeholderTextColor={theme.textSecondary}
          />

          {error ? <Text style={[styles.errorText, { color: theme.error }]}>{error}</Text> : null}

          <Pressable
            style={({ pressed }) => [
              styles.loginButton,
              {
                backgroundColor: theme.primary,
                opacity: pressed || isSubmitting ? 0.85 : 1,
              },
            ]}
            onPress={handleLogin}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.loginButtonText}>Entrar</Text>
            )}
          </Pressable>
        </View>

        <View style={[styles.allowedCard, { borderColor: theme.border, backgroundColor: theme.card }]}>
          <Text style={[styles.allowedTitle, { color: theme.text }]}>Usuarios permitidos</Text>
          {ALLOWED_USERS.map((user) => (
            <Pressable
              key={user.correo}
              style={({ pressed }) => [
                styles.userRow,
                { borderColor: theme.border, opacity: pressed ? 0.8 : 1 },
              ]}
              onPress={() => {
                setCorreo(user.correo);
                setContrasena('password123');
                setError(null);
              }}
            >
              <Text style={[styles.userName, { color: theme.text }]}>{user.nombre}</Text>
              <Text style={[styles.userEmail, { color: theme.textSecondary }]}>{user.correo}</Text>
            </Pressable>
          ))}
          <Text style={[styles.hint, { color: theme.textSecondary }]}>Contraseña actual de pruebas: password123</Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 24,
    justifyContent: 'center',
    gap: 18,
  },
  header: {
    marginBottom: 8,
  },
  title: {
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: 1,
  },
  subtitle: {
    marginTop: 4,
    fontSize: 16,
    fontWeight: '500',
  },
  formCard: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    gap: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
  },
  errorText: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: '600',
  },
  loginButton: {
    marginTop: 12,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  loginButtonText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 15,
  },
  allowedCard: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    gap: 8,
  },
  allowedTitle: {
    fontWeight: '700',
    fontSize: 15,
    marginBottom: 4,
  },
  userRow: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  userName: {
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  userEmail: {
    fontSize: 12,
    marginTop: 2,
  },
  hint: {
    marginTop: 8,
    fontSize: 12,
  },
});

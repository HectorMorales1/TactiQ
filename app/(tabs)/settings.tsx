import { FontAwesome } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../../src/context/AuthContext';
import { useTheme } from '../../src/context/ThemeContext';
interface SettingRowProps {
  icon: keyof typeof FontAwesome.glyphMap;
  title: string;
  rightElement?: React.ReactNode;
  onPress?: () => void;
}

export default function SettingsScreen() {
  const { isDarkMode, toggleTheme, theme } = useTheme(); 
  const { user, logout } = useAuth();
  
  const [notifications, setNotifications] = useState(true);
  const router = useRouter();

  const SettingRow = ({ icon, title, rightElement, onPress }: SettingRowProps) => (
    <TouchableOpacity 
      style={[styles.row, { borderBottomColor: theme.border }]} 
      onPress={onPress} 
      disabled={!onPress}
    >
      <View style={styles.rowLeft}>
        <FontAwesome name={icon} size={20} color={theme.textSecondary} style={styles.icon} />
        <Text style={[styles.rowTitle, { color: theme.text }]}>{title}</Text>
      </View>
      {rightElement || <FontAwesome name="angle-right" size={20} color={theme.textSecondary} />}
    </TouchableOpacity>
  );

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      
      <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>Cuenta</Text>
      <View style={[styles.section, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <View style={[styles.accountSummary, { borderBottomColor: theme.border }]}>
          <Text style={[styles.accountName, { color: theme.text }]}>{user?.nombreUsuario ?? 'Sin sesión'}</Text>
          <Text style={[styles.accountMail, { color: theme.textSecondary }]}>{user?.correo ?? ''}</Text>
        </View>
        <SettingRow icon="user" title="Editar Perfil" onPress={() => console.log('Perfil')} />
        <SettingRow icon="lock" title="Cambiar Contraseña" onPress={() => console.log('Password')} />
      </View>

      <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>Preferencias</Text>
      <View style={[styles.section, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <SettingRow 
          icon="moon-o" 
          title="Modo Oscuro" 
          rightElement={
            <Switch 
              value={isDarkMode} 
              onValueChange={toggleTheme} 
              trackColor={{ false: '#767577', true: theme.primary }}
              thumbColor={isDarkMode ? '#FFF' : '#f4f3f4'}
            />
          } 
        />
        <SettingRow icon="language" title="Idioma" onPress={() => console.log('Idioma')} />
      </View>

      <Text style={[styles.sectionTitle, { color: theme.textSecondary }]} >Información</Text>
      <View style={[styles.section, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <SettingRow icon="info-circle" title="Acerca de TACTIQ"  onPress={() => router.push('../about')}  />
        <SettingRow icon="sign-out" title="Cerrar Sesión" onPress={logout} />
      </View>

      <Text style={styles.versionText}>Versión 1.0.0</Text>
    </ScrollView>
  );
}

// Ya no hay colores fijos aquí, los gestionamos arriba
const styles = StyleSheet.create({
  container: { flex: 1 },
  sectionTitle: { fontSize: 14, fontWeight: 'bold', marginLeft: 20, marginTop: 25, marginBottom: 8, textTransform: 'uppercase' },
  section: { borderTopWidth: 1, borderBottomWidth: 1 },
  accountSummary: { paddingVertical: 14, paddingHorizontal: 20, borderBottomWidth: 1 },
  accountName: { fontSize: 16, fontWeight: '700' },
  accountMail: { fontSize: 13, marginTop: 2 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 15, paddingHorizontal: 20, borderBottomWidth: 1 },
  rowLeft: { flexDirection: 'row', alignItems: 'center' },
  icon: { width: 25, textAlign: 'center', marginRight: 15 },
  rowTitle: { fontSize: 16 },
  versionText: { textAlign: 'center', color: '#AAA', marginTop: 30, marginBottom: 40 }
});
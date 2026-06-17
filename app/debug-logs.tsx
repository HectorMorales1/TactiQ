import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { getLogs, clearLogs } from '../src/utils/debugLogger';
import { useTheme } from '../src/context/ThemeContext';

export default function DebugLogsScreen() {
  const { theme } = useTheme();
  const [logs, setLogs] = useState('');

  const load = async () => {
    const txt = await getLogs();
    setLogs(txt || '--- no logs ---');
  };

  useEffect(() => { load(); }, []);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}> 
      <View style={styles.buttons}>
        <TouchableOpacity style={[styles.btn, { backgroundColor: theme.primary }]} onPress={load}>
          <Text style={styles.btnText}>Refrescar</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.btn, { backgroundColor: '#cc3333' }]} onPress={async () => { await clearLogs(); load(); }}>
          <Text style={styles.btnText}>Limpiar</Text>
        </TouchableOpacity>
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={{ padding: 12 }}>
        <Text style={[styles.text, { color: theme.text }]}>{logs}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  buttons: { flexDirection: 'row', justifyContent: 'space-between', padding: 12 },
  btn: { padding: 10, borderRadius: 8, minWidth: 120, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '600' },
  scroll: { flex: 1 },
  text: { fontFamily: 'monospace' },
});

import { FontAwesome } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import MatchCard from '../../src/components/MatchCard';
import { useTheme } from '../../src/context/ThemeContext';
import db from '../../src/services/database';

export default function MatchListScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [matches, setMatches] = useState<any[]>([]);
  const [loadingMatches, setLoadingMatches] = useState(true);

  const parseMatchDate = (fecha: any): Date | null => {
    if (!fecha) return null;
    if (fecha instanceof Date) return fecha;

    const parsedIso = new Date(fecha);
    if (!isNaN(parsedIso.getTime())) return parsedIso;

    const parts = String(fecha).split('/');
    if (parts.length === 3) {
      const day = Number(parts[0]);
      const month = Number(parts[1]) - 1;
      const year = Number(parts[2]);
      const parsed = new Date(year, month, day);
      if (!isNaN(parsed.getTime())) return parsed;
    }

    return null;
  };

  const formatMatchStatus = (fecha: any, localScore: any, rivalScore: any): 'played' | 'future' => {
    const hasScore = localScore != null && rivalScore != null && (Number(localScore) !== 0 || Number(rivalScore) !== 0);
    if (hasScore) return 'played';

    const matchDate = parseMatchDate(fecha);
    if (!matchDate) return 'future';
    return matchDate < new Date() ? 'played' : 'future';
  };

  const loadMatches = useCallback(async () => {
    setLoadingMatches(true);
    try {
      const matchesArray = await db.getMatches();
      console.log('Raw matches from API:', matchesArray);

      const mappedMatches = matchesArray.map((p: any) => {
        const scoreLocal = p.golesLocal ?? p.GolesLocal;
        const scoreRival = p.golesVisitante ?? p.GolesVisitante;
        return {
          id_partido: p.idPartido ?? p.IdPartido,
          local_nombre: p.local_nombre || p.nombreEquipoLocal || 'Local',
          rival_nombre: p.rival_nombre || p.nombreEquipoVisitante || 'Rival',
          local_logo: p.local_logo || 'https://via.placeholder.com/50',
          rival_logo: p.rival_logo || 'https://via.placeholder.com/50',
          status: formatMatchStatus(p.fecha, scoreLocal, scoreRival),
          fecha: parseMatchDate(p.fecha),
          score_local: scoreLocal,
          score_rival: scoreRival,
        };
      });

      const uniqueMatches = Array.from(
        new Map(mappedMatches.map((match) => [String(match.id_partido), match])).values()
      );

      console.log('Mapped matches:', uniqueMatches);
      setMatches(uniqueMatches);
    } catch (err) {
      console.warn('Failed to load matches from API', err);
      setMatches([]);
    } finally {
      setLoadingMatches(false);
    }
  }, []);

  useEffect(() => {
    loadMatches();
  }, [loadMatches]);

  useFocusEffect(
    useCallback(() => {
      loadMatches();
    }, [loadMatches])
  );

  const filteredMatches = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    if (query === '') return matches;

    return matches.filter((match) => {
      return (
        match.local_nombre.toLowerCase().includes(query) ||
        match.rival_nombre.toLowerCase().includes(query)
      );
    });
  }, [searchQuery, matches]);

  const handlePressMatch = (id_partido: number) => {
    router.push(`/match/${id_partido}`);
  };

  const handleDeleteMatch = async (id_partido: number) => {
    try {
      console.log('index: request delete match', id_partido);
      const deleted = await db.deleteMatch(id_partido.toString());
      console.log('index: deleteMatch result', deleted);
      if (!deleted) {
        Alert.alert('Error', 'No se pudo eliminar el partido.');
        return;
      }
      setMatches((prevMatches) => prevMatches.filter((m) => m.id_partido !== id_partido));
    } catch (error) {
      console.warn('Error deleting match', error);
      Alert.alert('Error', 'Ocurrió un error al eliminar el partido.');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.searchContainer, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
        <View style={[styles.searchBar, { backgroundColor: theme.background }]}>
          <FontAwesome name="search" size={18} color={theme.textSecondary} style={styles.searchIcon} />
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Buscar por equipo..."
            placeholderTextColor={theme.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {loadingMatches ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primary} />
          <Text style={{ color: theme.text, marginTop: 10 }}>Cargando partidos...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredMatches}
          keyExtractor={(item) => item.id_partido.toString()}
          renderItem={({ item }) => (
            <MatchCard 
              match={item} 
              onPress={() => handlePressMatch(item.id_partido)}
              onDelete={handleDeleteMatch}
            />
          )}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={{ color: theme.textSecondary }}>No hay partidos que coincidan</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  searchContainer: { padding: 15, borderBottomWidth: 1 },
  searchBar: { flexDirection: 'row', alignItems: 'center', borderRadius: 8, paddingHorizontal: 12 },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, paddingVertical: 10, fontSize: 16 },
  listContent: { padding: 15 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyContainer: { alignItems: 'center', marginTop: 50 },
});
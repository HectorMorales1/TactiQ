// Archivo: app/match/[id].tsx
import { FontAwesome } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AddEventModal, { TimelineEvent } from '../../src/components/AddEventModal';
import TimelineItem from '../../src/components/TimelineItem';
import { useTheme } from '../../src/context/ThemeContext'; // Importamos el contexto
import db from '../../src/services/database';
import mockMatches from '../consts/matches';

export default function MatchDetailScreen() {
  const { theme } = useTheme(); // Extraemos el tema actual

  const { id } = useLocalSearchParams();
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [eventToEdit, setEventToEdit] = useState<TimelineEvent | null>(null);
  const [match, setMatch] = useState<any | null>(null);
  const [loadingMatch, setLoadingMatch] = useState(true);
  const fallbackMatch = mockMatches.find(m => m.id_partido === Number(id));
  const router = useRouter(); 
  
  const handleUploadVideo = () => {
    router.push(`/upload-video/${id}`);
  };

  const handleAddEvent = () => {
    setEventToEdit(null);
    setIsAddModalVisible(true);
  };

  const handleSaveNewEvent = async (newEvent: TimelineEvent) => {
    try {
      if (!id) {
        Alert.alert('Error', 'No se encontró el partido para guardar el evento.');
        return;
      }

      const payload = {
        minute: newEvent.minute,
        type: newEvent.type,
        playerId: newEvent.playerId,
        playerName: newEvent.playerName,
        playerNumber: newEvent.playerNumber,
        second: newEvent.second,
        tipoLanzamiento: newEvent.tipoLanzamiento,
        resultadoLanzamiento: newEvent.resultadoLanzamiento,
        idSituacion: newEvent.idSituacion,
        idZona: newEvent.idZona,
        idEquipo: newEvent.idEquipo,
        marcadorPropio: newEvent.marcadorPropio,
        marcadorRival: newEvent.marcadorRival,
        descripcion: newEvent.descripcion,
      };

      const isEditing = !!eventToEdit;
      const saved = isEditing
        ? await db.updateEvent(id as string, newEvent.id, payload)
        : await db.addEvent(id as string, payload);

      if (!saved) {
        Alert.alert('Error', isEditing ? 'No se pudo editar el evento en la API.' : 'No se pudo guardar el evento en la API.');
        return;
      }

      const eventFromApi: TimelineEvent = {
        id: saved.id?.toString() || newEvent.id,
        minute: saved.minute ?? newEvent.minute,
        type: (saved.type ?? newEvent.type) as TimelineEvent['type'],
        playerId: saved.playerId ?? newEvent.playerId,
        playerName: saved.playerName ?? newEvent.playerName,
        playerNumber: saved.playerNumber ?? newEvent.playerNumber ?? 0,
      };

      setEvents((prevEvents) => {
        if (isEditing) {
          return prevEvents.map((evt) => (evt.id === newEvent.id ? eventFromApi : evt));
        }
        return [eventFromApi, ...prevEvents];
      });
      setEventToEdit(null);
      setIsAddModalVisible(false);
    } catch (error) {
      console.warn('Error saving event', error);
      Alert.alert('Error', 'Ocurrió un error al guardar el evento.');
    }
  };

  const handleEditEvent = (event: TimelineEvent) => {
    setEventToEdit(event);
    setIsAddModalVisible(true);
  };

  const handleDeleteEvent = async (event: TimelineEvent) => {
    Alert.alert(
      'Eliminar evento',
      '¿Estás seguro de que quieres eliminar este evento?',
      [
        { text: 'Cancelar', onPress: () => {}, style: 'cancel' },
        {
          text: 'Eliminar',
          onPress: async () => {
            try {
              if (!id) {
                Alert.alert('Error', 'No se encontró el partido.');
                return;
              }
              const deleted = await db.deleteEvent(id as string, event.id);
              if (!deleted) {
                Alert.alert('Error', 'No se pudo eliminar el evento.');
                return;
              }
              setEvents((prevEvents) => prevEvents.filter((evt) => evt.id !== event.id));
            } catch (error) {
              console.warn('Error deleting event', error);
              Alert.alert('Error', 'Ocurrió un error al eliminar el evento.');
            }
          },
          style: 'destructive',
        },
      ]
    );
  };

  useEffect(() => {
    let mounted = true;
    async function loadMatch() {
      setLoadingMatch(true);
      try {
        if (!id) return;
        const m = await db.getMatch(id as string);
        if (mounted) {
          setMatch(m || fallbackMatch || null);
          if (m) {
            if (m.eventos && Array.isArray(m.eventos) && m.eventos.length > 0) {
              const mapped = m.eventos.map((ev: any, idx: number) => {
                const rawType = String(ev.tipoEvento ?? ev.type ?? ev.tipo_evento ?? '').toLowerCase();
                let mappedType: TimelineEvent['type'] = 'evento' as any;
                if (rawType.includes('amarill')) mappedType = 'amarilla';
                else if (rawType.includes('roja')) mappedType = 'roja';
                else if (rawType.includes('2min') || rawType.includes('exclusion')) mappedType = '2min';
                else if (rawType.includes('gol') || rawType.includes('lanzamiento')) mappedType = 'gol';

                return {
                  id: (ev.idEvento ?? ev.id)?.toString() || `${m.id}-${idx}`,
                  minute: Number(ev.minuto ?? ev.minute ?? 0),
                  type: mappedType,
                  playerId: ev.playerId ?? ev.id_jugador ?? undefined,
                  playerName: ev.nombreJugador ?? ev.playerName ?? ev.nombreEquipo ?? 'Evento',
                  playerNumber: ev.playerNumber ?? ev.dorsal ?? 0,
                } as TimelineEvent;
              });
              setEvents(mapped);
            } else {
              setEvents([]);
            }
          }
        }
      } catch (err) {
        console.warn('Failed to load match', err);
        if (mounted) setMatch(fallbackMatch || null);
      } finally {
        if (mounted) setLoadingMatch(false);
      }
    }
    loadMatch();
    return () => { mounted = false; };
  }, [id]);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* HEADER DEL PARTIDO */}
      <View style={[styles.headerCard, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
        {loadingMatch ? (
          <ActivityIndicator size="large" color={theme.primary} />
        ) : (
          <>
            {/* Teams with logos */}
            <View style={styles.teamsContainer}>
              <View style={styles.teamColumn}>
                {match?.equipoLocal?.imagenLogo && (
                  <Image 
                    source={{ uri: match.equipoLocal.imagenLogo }} 
                    style={styles.teamLogo}
                  />
                )}
                <Text style={[styles.teamName, { color: theme.text }]}>{match?.equipoLocal?.nombre || 'Local'}</Text>
              </View>
              
              <View style={styles.scoreContainer}>
                <Text style={[styles.scoreText, { color: theme.text }]}>{match?.equipoLocal?.goles ?? match?.score_local ?? '-'}</Text>
                <Text style={[styles.separator, { color: theme.textSecondary }]}>-</Text>
                <Text style={[styles.scoreText, { color: theme.text }]}>{match?.equipoVisitante?.goles ?? match?.score_rival ?? '-'}</Text>
              </View>
              
              <View style={styles.teamColumn}>
                {match?.equipoVisitante?.imagenLogo && (
                  <Image 
                    source={{ uri: match.equipoVisitante.imagenLogo }} 
                    style={styles.teamLogo}
                  />
                )}
                <Text style={[styles.teamName, { color: theme.text }]}>{match?.equipoVisitante?.nombre || 'Rival'}</Text>
              </View>
            </View>
            
            <Text style={styles.statusText}>{match?.condicion || match?.status || ''}</Text>
          </>
        )}
      </View>

      {/* BOTONERA DE ACCIONES */}
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.aiButton} onPress={handleUploadVideo}>
          <FontAwesome name="video-camera" size={20} color="#FFF" style={{ marginRight: 10 }} />
          <Text style={styles.aiButtonText}>Cargar vídeo (IA)</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.addButton, { backgroundColor: theme.primary }]} onPress={handleAddEvent}>
          <FontAwesome name="pencil" size={20} color="#FFF" style={{ marginRight: 10 }} />
          <Text style={styles.addButtonText}>Añadir manual</Text>
        </TouchableOpacity>
      </View>

      {/* LÍNEA DE TIEMPO */}
      <View style={styles.timelineContainer}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Línea de Tiempo</Text>
        <FlatList
          data={events}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TimelineItem event={item} onEdit={handleEditEvent} onDelete={handleDeleteEvent} />
          )}
          showsVerticalScrollIndicator={false}
        />
      </View>

      <AddEventModal
        visible={isAddModalVisible}
        onClose={() => {
          setIsAddModalVisible(false);
          setEventToEdit(null);
        }}
        onSave={handleSaveNewEvent}
        eventToEdit={eventToEdit}
      />
    </View>
  );
}

// ESTILOS: Se han limpiado los colores estáticos de fondos y textos adaptables
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerCard: {
    padding: 20,
    alignItems: 'center',
    borderBottomWidth: 1,
  },
  teamsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    width: '100%',
    marginBottom: 10,
  },
  teamColumn: {
    alignItems: 'center',
    flex: 1,
  },
  teamLogo: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginBottom: 8,
    backgroundColor: '#F0F0F0',
  },
  teamName: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  scoreText: {
    fontSize: 36,
    fontWeight: 'bold',
  },
  separator: {
    fontSize: 28,
    marginHorizontal: 10,
    fontWeight: '300',
  },
  statusText: {
    fontSize: 14,
    color: '#28a745', // Verde semántico mantenido
    fontWeight: '600',
    marginTop: 5,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 15,
  },
  aiButton: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#6f42c1', // Morado semántico de IA mantenido
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  aiButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  addButton: {
    flex: 1,
    flexDirection: 'row',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  timelineContainer: {
    flex: 1,
    paddingTop: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 15,
    marginBottom: 15,
  }
});
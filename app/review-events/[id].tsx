import { FontAwesome } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AddEventModal, { TimelineEvent, TipoEvento } from '../../src/components/AddEventModal';
import TimelineItem from '../../src/components/TimelineItem';
import { useTheme } from '../../src/context/ThemeContext';
import db from '../../src/services/database';
import mockMatches from '../consts/matches';

// Mapea el string que devuelve la API al TipoEvento de la DB
function mapTipoEvento(raw: string): TipoEvento {
  const s = raw.toLowerCase().trim();
  // API standard types
  if (s === 'lanzamiento_recibido' || s === 'gol_recibido' || s === 'lanzamiento recibido') return 'lanzamiento_recibido';
  if (s === 'lanzamiento')   return 'lanzamiento';
  if (s === 'exclusion_2min' || s.includes('exclusion') || s.includes('2min')) return 'exclusion_2min';
  if (s.includes('amarill'))  return 'amarilla';
  if (s === 'azul')           return 'azul';
  if (s.includes('roja'))     return 'roja';
  if (s === 'asistencia')     return 'asistencia';
  if (s === 'recuperacion')   return 'recuperacion';
  if (s === 'perdida')        return 'perdida';
  if (s === 'pasos')          return 'pasos';
  if (s === 'dobles')         return 'dobles';
  if (s === 'falta_ataque')   return 'falta_ataque';
  // IA detector types - map to closest match
  if (s === 'gol' || s === 'gol_gol' || s === 'anotacion') return 'lanzamiento'; // Will have resultadoLanzamiento=gol
  if (s === 'parada' || s === 'defensa' || s === 'bloqueo') return 'lanzamiento_recibido';
  if (s === 'ataque' || s === 'ofensiva') return 'lanzamiento';
  if (s === 'poste' || s === 'palo') return 'lanzamiento'; // Will have resultadoLanzamiento=poste
  if (s === 'temporal' || s.includes('tiempo')) return 'exclusion_2min';
  if (s === 'tarjeta') return 'amarilla'; // Default to yellow
  // fallback razonable
  return 'lanzamiento';
}

export default function MatchDetailScreen() {
  const { theme } = useTheme();
  const { id, eventosIA } = useLocalSearchParams();
  const router = useRouter();

  const [events,           setEvents]           = useState<TimelineEvent[]>([]);
  const [isAddModalVisible,setIsAddModalVisible] = useState(false);
  const [eventToEdit,      setEventToEdit]       = useState<TimelineEvent | null>(null);
  const [match,            setMatch]             = useState<any | null>(null);
  const [loadingMatch,     setLoadingMatch]      = useState(true);
  const [savingIAEvents,   setSavingIAEvents]    = useState(false);

  const fallbackMatch = mockMatches.find(m => m.id_partido === Number(id));

  // ── Parsear eventos de la IA
  const parseIAEvents = (iaEventsJson?: string | string[]): TimelineEvent[] => {
    if (!iaEventsJson) return [];
    try {
      const raw = typeof iaEventsJson === 'string' ? decodeURIComponent(iaEventsJson) : iaEventsJson;
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (!Array.isArray(parsed)) return [];
      
      return parsed.map((ev: any, idx: number) => {
        const minute = ev.minuto ?? ev.minute ?? 0;
        const second = ev.segundo ?? ev.second ?? 0;
        const tipo = ev.tipo ?? ev.type ?? ev.tipo_evento ?? 'lanzamiento';
        const dorsal = ev.dorsal ?? ev.playerNumber ?? undefined;
        const zona = ev.zona ?? ev.idZona ?? undefined;
        const situacion = ev.sit ?? ev.situacion ?? ev.idSituacion ?? undefined;
        const playerNum = dorsal != null ? Number(dorsal) : 0;
        
        return {
          id: `ia_${minute}_${second}_${idx}`,
          minute: Number(minute),
          second: Number(second),
          type: mapTipoEvento(tipo),
          playerId: undefined,
          playerName: playerNum ? `Dorsal ${playerNum}` : 'Evento IA',
          playerNumber: playerNum,
          tipoLanzamiento: undefined,
          resultadoLanzamiento: undefined,
          idSituacion: situacion ? Number(situacion) : undefined,
          idZona: zona ? Number(zona) : undefined,
          idEquipo: undefined,
          marcadorPropio: undefined,
          marcadorRival: undefined,
          descripcion: `Detectado por IA: ${tipo}`,
        };
      });
    } catch (err) {
      console.warn('Error parsing IA events:', err);
      return [];
    }
  };

  // ── Guardar todos los eventos de IA en la BD
  const handleSaveAllIAEvents = async () => {
    if (!id) {
      Alert.alert('Error', 'No se encontró el partido.');
      return;
    }
    
    const iaEvents = parseIAEvents(eventosIA);
    if (iaEvents.length === 0) {
      Alert.alert('Sin eventos', 'No hay eventos de IA para guardar.');
      return;
    }

    setSavingIAEvents(true);
    try {
      let savedCount = 0;
      for (const evt of iaEvents) {
        const payload = {
          minute: evt.minute,
          second: evt.second ?? 0,
          type: evt.type,
          playerId: evt.playerId ?? undefined,
          playerName: evt.playerName ?? (evt.playerNumber ? `Dorsal ${evt.playerNumber}` : undefined),
          playerNumber: evt.playerNumber ?? undefined,
          tipoLanzamiento: evt.tipoLanzamiento ?? undefined,
          resultadoLanzamiento: evt.resultadoLanzamiento ?? undefined,
          idSituacion: evt.idSituacion ?? undefined,
          idZona: evt.idZona ?? undefined,
          idEquipo: evt.idEquipo ?? undefined,
          marcadorPropio: evt.marcadorPropio ?? 0,
          marcadorRival: evt.marcadorRival ?? 0,
          descripcion: evt.descripcion ?? undefined,
        };
        const saved = await db.addEvent(id as string, payload);
        if (saved) savedCount++;
      }
      Alert.alert('Éxito', `${savedCount} eventos guardados en la BD.`);
      // Recargar eventos desde la BD
      const m = await db.getMatch(id as string);
      if (m?.eventos?.length > 0) {
        const mapped = m.eventos.map((ev: any, idx: number) => ({
          id: (ev.idEvento ?? ev.id)?.toString() || `${m.id}-${idx}`,
          minute: Number(ev.minuto ?? ev.minute ?? 0),
          second: Number(ev.segundo ?? ev.second ?? 0) || undefined,
          type: mapTipoEvento(ev.tipoEvento ?? ev.type ?? ev.tipo_evento ?? ''),
          tipoLanzamiento: ev.tipoLanzamiento ?? ev.tipo_lanzamiento,
          resultadoLanzamiento: ev.resultadoLanzamiento ?? ev.resultado_lanzamiento,
          playerId: ev.playerId ?? ev.id_jugador,
          playerName: ev.nombreJugador ?? ev.playerName ?? ev.nombre_jugador ?? 'Evento',
          playerNumber: ev.playerNumber ?? ev.dorsal ?? 0,
          idSituacion: ev.idSituacion ?? ev.id_situacion,
          idZona: ev.idZona ?? ev.id_zona,
          idEquipo: ev.idEquipo ?? ev.id_equipo,
          marcadorPropio: ev.marcadorPropio ?? ev.marcador_propio,
          marcadorRival: ev.marcadorRival ?? ev.marcador_rival,
          descripcion: ev.descripcion,
        }));
        setEvents(mapped);
      }
    } catch (err) {
      console.warn('Error saving IA events:', err);
      Alert.alert('Error', 'No se pudieron guardar los eventos de IA.');
    } finally {
      setSavingIAEvents(false);
    }
  };

  // ── Handlers UI 
  const handleUploadVideo = () => router.push(`/upload-video/${id}`);

  const handleAddEvent = () => {
    setEventToEdit(null);
    setIsAddModalVisible(true);
  };

  const handleEditEvent = (event: TimelineEvent) => {
    setEventToEdit(event);
    setIsAddModalVisible(true);
  };

  // ── Guardar evento (nuevo o editado) 
  const handleSaveNewEvent = async (newEvent: TimelineEvent): Promise<boolean> => {
    if (!id) {
      Alert.alert('Error', 'No se encontró el partido para guardar el evento.');
      return false;
    }

    // El payload usa los nombres de campo que espera la API/query del frontend
    const payload = {
      minute:               newEvent.minute,
      second:               newEvent.second ?? 0,
      type:                 newEvent.type,
      playerId:             newEvent.playerId,
      playerName:           newEvent.playerName ?? undefined,
      playerNumber:         newEvent.playerNumber ?? undefined,
      tipoLanzamiento:      newEvent.tipoLanzamiento ?? undefined,
      resultadoLanzamiento: newEvent.resultadoLanzamiento ?? undefined,
      idSituacion:          newEvent.idSituacion ?? undefined,
      idZona:               newEvent.idZona ?? undefined,
      idEquipo:             newEvent.idEquipo ?? undefined,
      marcadorPropio:       newEvent.marcadorPropio ?? 0,
      marcadorRival:        newEvent.marcadorRival ?? 0,
      descripcion:          newEvent.descripcion ?? undefined,
    };

    try {
      const isEditing = !!eventToEdit;
      const saved = isEditing
        ? await db.updateEvent(id as string, newEvent.id, payload)
        : await db.addEvent(id as string, payload);
      
      if (!saved) {
        Alert.alert('Error', isEditing
          ? 'No se pudo editar el evento en la API.'
          : 'No se pudo guardar el evento en la API.');
        return false;
      }

      // Reconstruir el evento con todos los campos (API puede devolver más datos)
      const eventFromApi: TimelineEvent = {
        id:                   (saved.id ?? saved.idEvento)?.toString() || newEvent.id,
        minute:               saved.minute   ?? saved.minuto   ?? newEvent.minute,
        second:               saved.second   ?? saved.segundo  ?? newEvent.second,
        type:                 mapTipoEvento(saved.type ?? saved.tipoEvento ?? newEvent.type),
        tipoLanzamiento:      (saved.tipoLanzamiento ?? newEvent.tipoLanzamiento) as typeof newEvent.tipoLanzamiento,
        resultadoLanzamiento: (saved.resultadoLanzamiento ?? newEvent.resultadoLanzamiento) as typeof newEvent.resultadoLanzamiento,
        playerId:             saved.playerId  ?? saved.idJugador  ?? newEvent.playerId,
        playerName:           saved.playerName ?? saved.nombreJugador ?? newEvent.playerName,
        playerNumber:         saved.playerNumber ?? saved.dorsal ?? newEvent.playerNumber ?? 0,
        idSituacion:          saved.idSituacion  ?? newEvent.idSituacion,
        idZona:               saved.idZona       ?? newEvent.idZona,
        idEquipo:             saved.idEquipo     ?? newEvent.idEquipo,
        marcadorPropio:       saved.marcadorPropio ?? newEvent.marcadorPropio,
        marcadorRival:        saved.marcadorRival  ?? newEvent.marcadorRival,
        descripcion:          saved.descripcion   ?? newEvent.descripcion,
      };

      setEvents((prev) =>
        isEditing
          ? prev.map((evt) => (evt.id === newEvent.id ? eventFromApi : evt))
          : [eventFromApi, ...prev]
      );
      setEventToEdit(null);
      return true;
    } catch (error) {
      console.warn('Error saving event', error);
      Alert.alert('Error', 'Ocurrió un error al guardar el evento.');
      return false;
    }
  };

  // ── Borrar evento ─
  const handleDeleteEvent = async (event: TimelineEvent) => {
    if (!id) {
      Alert.alert('Error', 'No se encontró el partido.');
      return;
    }
    try {
      const deleted = await db.deleteEvent(id as string, event.id);
      if (!deleted) {
        Alert.alert('Error', 'No se pudo eliminar el evento.');
        return;
      }
      setEvents((prev) => prev.filter((evt) => evt.id !== event.id));
    } catch (error) {
      console.warn('Error deleting event', error);
      Alert.alert('Error', 'Ocurrió un error al eliminar el evento.');
    }
  };

  // ── Cargar partido 
  useEffect(() => {
    let mounted = true;
    async function loadMatch() {
      setLoadingMatch(true);
      try {
        if (!id) return;
        const m = await db.getMatch(id as string);
        if (!mounted) return;

        setMatch(m || fallbackMatch || null);

        // Priorizar eventos de IA si vienen en los parámetros
        if (eventosIA) {
          const iaEvents = parseIAEvents(eventosIA);
          if (iaEvents.length > 0) {
            setEvents(iaEvents);
            setLoadingMatch(false);
            return;
          }
        }

        if (m?.eventos?.length > 0) {
          const mapped: TimelineEvent[] = m.eventos.map((ev: any, idx: number) => ({
            id:                   (ev.idEvento ?? ev.id)?.toString() || `${m.id}-${idx}`,
            minute:               Number(ev.minuto ?? ev.minute ?? 0),
            second:               Number(ev.segundo ?? ev.second ?? 0) || undefined,
            type:                 mapTipoEvento(ev.tipoEvento ?? ev.type ?? ev.tipo_evento ?? ''),
            tipoLanzamiento:      ev.tipoLanzamiento ?? ev.tipo_lanzamiento,
            resultadoLanzamiento: ev.resultadoLanzamiento ?? ev.resultado_lanzamiento,
            playerId:             ev.playerId ?? ev.id_jugador,
            playerName:           ev.nombreJugador ?? ev.playerName ?? ev.nombre_jugador ?? 'Evento',
            playerNumber:         ev.playerNumber ?? ev.dorsal ?? 0,
            idSituacion:          ev.idSituacion ?? ev.id_situacion,
            idZona:               ev.idZona ?? ev.id_zona,
            idEquipo:             ev.idEquipo ?? ev.id_equipo,
            marcadorPropio:       ev.marcadorPropio ?? ev.marcador_propio,
            marcadorRival:        ev.marcadorRival  ?? ev.marcador_rival,
            descripcion:          ev.descripcion,
          }));
          setEvents(mapped);
        } else {
          setEvents([]);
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
  }, [id, eventosIA]);

  // ── Render ──────
  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>

      {/* HEADER DEL PARTIDO */}
      <View style={[styles.headerCard, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
        {loadingMatch ? (
          <ActivityIndicator size="large" color={theme.primary} />
        ) : (
          <>
            <View style={styles.teamsContainer}>
              <View style={styles.teamColumn}>
                {match?.equipoLocal?.imagenLogo && (
                  <Image source={{ uri: match.equipoLocal.imagenLogo }} style={styles.teamLogo} />
                )}
                <Text style={[styles.teamName, { color: theme.text }]}>
                  {match?.equipoLocal?.nombre || 'Local'}
                </Text>
              </View>

              <View style={styles.scoreContainer}>
                <Text style={[styles.scoreText, { color: theme.text }]}>
                  {match?.equipoLocal?.goles ?? match?.score_local ?? '-'}
                </Text>
                <Text style={[styles.separator, { color: theme.textSecondary }]}>-</Text>
                <Text style={[styles.scoreText, { color: theme.text }]}>
                  {match?.equipoVisitante?.goles ?? match?.score_rival ?? '-'}
                </Text>
              </View>

              <View style={styles.teamColumn}>
                {match?.equipoVisitante?.imagenLogo && (
                  <Image source={{ uri: match.equipoVisitante.imagenLogo }} style={styles.teamLogo} />
                )}
                <Text style={[styles.teamName, { color: theme.text }]}>
                  {match?.equipoVisitante?.nombre || 'Rival'}
                </Text>
              </View>
            </View>
            <Text style={styles.statusText}>{match?.condicion || match?.status || ''}</Text>
          </>
        )}
      </View>

      {/* BOTONERA */}
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.aiButton} onPress={handleUploadVideo}>
          <FontAwesome name="video-camera" size={20} color="#FFF" style={{ marginRight: 10 }} />
          <Text style={styles.aiButtonText}>Cargar vídeo (IA)</Text>
        </TouchableOpacity>
        {eventosIA && (
          <TouchableOpacity 
            style={[styles.aiButton, { backgroundColor: '#4CAF50', opacity: savingIAEvents ? 0.5 : 1 }]}
            onPress={handleSaveAllIAEvents}
            disabled={savingIAEvents}
          >
            <FontAwesome name={savingIAEvents ? 'spinner' : 'floppy-o'} size={20} color="#FFF" style={{ marginRight: 10 }} />
            <Text style={styles.aiButtonText}>{savingIAEvents ? 'Guardando...' : 'Guardar IA'}</Text>
          </TouchableOpacity>
        )}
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
          ListEmptyComponent={
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              No hay eventos. Añade uno manualmente o carga un vídeo.
            </Text>
          }
        />
      </View>

      <AddEventModal
        visible={isAddModalVisible}
        onClose={() => { setIsAddModalVisible(false); setEventToEdit(null); }}
        onSave={handleSaveNewEvent}
        eventToEdit={eventToEdit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container:       { flex: 1 },
  headerCard:      { padding: 20, alignItems: 'center', borderBottomWidth: 1 },
  teamsContainer:  { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', width: '100%', marginBottom: 10 },
  teamColumn:      { alignItems: 'center', flex: 1 },
  teamLogo:        { width: 60, height: 60, borderRadius: 30, marginBottom: 8, backgroundColor: '#F0F0F0' },
  teamName:        { fontSize: 14, fontWeight: '600', textAlign: 'center' },
  scoreContainer:  { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10 },
  scoreText:       { fontSize: 36, fontWeight: 'bold' },
  separator:       { fontSize: 28, marginHorizontal: 10, fontWeight: '300' },
  statusText:      { fontSize: 14, color: '#28a745', fontWeight: '600', marginTop: 5 },
  actionButtons:   { flexDirection: 'row', justifyContent: 'space-between', padding: 15 },
  aiButton:        { flex: 1, flexDirection: 'row', backgroundColor: '#6f42c1', padding: 12, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  aiButtonText:    { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  addButton:       { flex: 1, flexDirection: 'row', padding: 12, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  addButtonText:   { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  timelineContainer: { flex: 1, paddingTop: 10 },
  sectionTitle:    { fontSize: 18, fontWeight: 'bold', marginLeft: 15, marginBottom: 15 },
  emptyText:       { textAlign: 'center', marginTop: 40, fontSize: 14, paddingHorizontal: 30 },
});
import { FontAwesome } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AddEventModal, { TimelineEvent, TipoEvento } from '../../src/components/AddEventModal';
import TimelineItem from '../../src/components/TimelineItem';
import { useTheme } from '../../src/context/ThemeContext';
import db from '../../src/services/database';
import mockMatches from '../consts/matches';

// Mapea el string que devuelve la API al TipoEvento de la DB
function mapTipoEvento(raw: string): TipoEvento {
  const s = raw.toLowerCase().trim();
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
  const [iaEventsParsed,   setIaEventsParsed]    = useState<TimelineEvent[]>([]);
  const [savingIaEvents,   setSavingIaEvents]    = useState(false);

  const fallbackMatch = mockMatches.find(m => m.id_partido === Number(id));

  // ── Handlers UI ───────────────────────────────────────────────────────────
  const handleUploadVideo = () => router.push(`/upload-video/${id}`);

  const handleAddEvent = () => {
    setEventToEdit(null);
    setIsAddModalVisible(true);
  };

  const handleEditEvent = (event: TimelineEvent) => {
    setEventToEdit(event);
    setIsAddModalVisible(true);
  };

  // ── Guardar evento (nuevo o editado) ──────────────────────────────────────
  const handleSaveNewEvent = async (newEvent: TimelineEvent) => {
    if (!id) {
      Alert.alert('Error', 'No se encontró el partido para guardar el evento.');
      return;
    }

    // El payload usa los nombres de campo que espera la API (.NET / ASP.NET Core)
    const payload = {
      minuto:               newEvent.minute,
      segundo:              newEvent.second ?? 0,
      tipoEvento:           newEvent.type,
      idJugador:            newEvent.playerId,
      tipoLanzamiento:      newEvent.tipoLanzamiento      ?? null,
      resultadoLanzamiento: newEvent.resultadoLanzamiento ?? null,
      idSituacion:          newEvent.idSituacion  ?? null,
      idZona:               newEvent.idZona       ?? null,
      idEquipo:             newEvent.idEquipo     ?? null,
      marcadorPropio:       newEvent.marcadorPropio ?? 0,
      marcadorRival:        newEvent.marcadorRival  ?? 0,
      descripcion:          newEvent.descripcion   ?? null,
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
        return;
      }

      // Reconstruir el evento con todos los campos (API puede devolver más datos)
      const eventFromApi: TimelineEvent = {
        id:                   (saved.id ?? saved.idEvento)?.toString() || newEvent.id,
        minute:               saved.minute   ?? saved.minuto   ?? newEvent.minute,
        second:               saved.second   ?? saved.segundo  ?? newEvent.second,
        type:                 mapTipoEvento(saved.type ?? saved.tipoEvento ?? newEvent.type),
        tipoLanzamiento:      saved.tipoLanzamiento      ?? newEvent.tipoLanzamiento,
        resultadoLanzamiento: saved.resultadoLanzamiento ?? newEvent.resultadoLanzamiento,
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
      setIsAddModalVisible(false);
    } catch (error) {
      console.warn('Error saving event', error);
      Alert.alert('Error', 'Ocurrió un error al guardar el evento.');
    }
  };

  // ── Borrar evento ──────────────────────────────────────────────────────────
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

  // ── Guardar todos los eventos de IA ────────────────────────────────────────
  const handleSaveAllIaEvents = async () => {
    if (!id || iaEventsParsed.length === 0) {
      Alert.alert('Info', 'No hay eventos de IA para guardar.');
      return;
    }

    setSavingIaEvents(true);
    try {
      for (const event of iaEventsParsed) {
        const payload = {
          minuto:               event.minute,
          segundo:              event.second ?? 0,
          tipoEvento:           event.type,
          idJugador:            event.playerId,
          tipoLanzamiento:      event.tipoLanzamiento      ?? null,
          resultadoLanzamiento: event.resultadoLanzamiento ?? null,
          idSituacion:          event.idSituacion  ?? null,
          idZona:               event.idZona       ?? null,
          idEquipo:             event.idEquipo     ?? null,
          marcadorPropio:       event.marcadorPropio ?? 0,
          marcadorRival:        event.marcadorRival  ?? 0,
          descripcion:          event.descripcion   ?? null,
        };
        const saved = await db.addEvent(id as string, payload);
        if (saved) {
          setEvents((prev) => [
            {
              ...event,
              id: (saved.id ?? saved.idEvento)?.toString() || event.id,
            },
            ...prev,
          ]);
        }
      }
      setIaEventsParsed([]);
      Alert.alert('✓ Éxito', `${iaEventsParsed.length} eventos de IA guardados correctamente.`);
    } catch (error) {
      console.warn('Error saving IA events', error);
      Alert.alert('Error', 'No se pudieron guardar todos los eventos de IA.');
    } finally {
      setSavingIaEvents(false);
    }
  };



  // ── Cargar partido ─────────────────────────────────────────────────────────
  useEffect(() => {
    let mounted = true;
    async function loadMatch() {
      setLoadingMatch(true);
      try {
        if (!id) return;
        const m = await db.getMatch(id as string);
        if (!mounted) return;

        setMatch(m || fallbackMatch || null);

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
  }, [id]);

  // ── Procesar eventos de IA ─────────────────────────────────────────────────
  useEffect(() => {
    if (!eventosIA) return;
    try {
      const parsed = typeof eventosIA === 'string' ? JSON.parse(eventosIA) : eventosIA;
      if (!Array.isArray(parsed)) {
        console.warn('eventosIA no es un array:', parsed);
        return;
      }
      const iaEvents: TimelineEvent[] = parsed.map((ev: any, idx: number) => ({
        id:                   `ia-${idx}-${Date.now()}`,
        minute:               Number(ev.minuto ?? ev.minute ?? ev.tiempo?.split(':')[0] ?? 0),
        second:               Number(ev.segundo ?? ev.second ?? ev.tiempo?.split(':')[1]?.split(/[^0-9]/)[0] ?? 0) || undefined,
        type:                 mapTipoEvento(ev.tipoEvento ?? ev.tipo_evento ?? ev.type ?? ''),
        tipoLanzamiento:      ev.tipoLanzamiento ?? ev.tipo_lanzamiento ?? null,
        resultadoLanzamiento: ev.resultadoLanzamiento ?? ev.resultado_lanzamiento ?? null,
        playerId:             ev.idJugador ?? ev.playerId ?? ev.dorsal ?? undefined,
        playerName:           ev.nombreJugador ?? ev.playerName ?? ev.nombre_jugador ?? 'IA Detected',
        playerNumber:         ev.playerNumber ?? ev.dorsal ?? 0,
        idSituacion:          ev.idSituacion ?? ev.id_situacion ?? ev.situacion ?? undefined,
        idZona:               ev.idZona ?? ev.id_zona ?? ev.zona ?? undefined,
        idEquipo:             ev.idEquipo ?? ev.id_equipo ?? undefined,
        marcadorPropio:       ev.marcadorPropio ?? ev.marcador_propio ?? 0,
        marcadorRival:        ev.marcadorRival ?? ev.marcador_rival ?? 0,
        descripcion:          ev.descripcion ?? `IA: ${ev.accion ?? ev.action}`,
      }));
      setIaEventsParsed(iaEvents);
      console.log('[ReviewEvents] Eventos IA procesados:', iaEvents.length);
    } catch (err) {
      console.warn('[ReviewEvents] Error al procesar eventosIA:', err);
    }
  }, [eventosIA]);

  // ── Render ─────────────────────────────────────────────────────────────────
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
        {iaEventsParsed.length > 0 && (
          <TouchableOpacity
            style={[styles.aiButton, { backgroundColor: '#28a745', marginLeft: 10 }]}
            onPress={handleSaveAllIaEvents}
            disabled={savingIaEvents}
          >
            <FontAwesome name="save" size={20} color="#FFF" style={{ marginRight: 10 }} />
            <Text style={styles.aiButtonText}>
              {savingIaEvents ? 'Guardando...' : `Guardar ${iaEventsParsed.length} eventos IA`}
            </Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={[styles.addButton, { backgroundColor: theme.primary }]} onPress={handleAddEvent}>
          <FontAwesome name="pencil" size={20} color="#FFF" style={{ marginRight: 10 }} />
          <Text style={styles.addButtonText}>Añadir manual</Text>
        </TouchableOpacity>
      </View>

      {/* VISTA PREVIA DE EVENTOS IA */}
      {iaEventsParsed.length > 0 && (
        <View style={[styles.previewCard, { backgroundColor: theme.card, borderColor: '#ffc107', borderWidth: 2 }]}>
          <Text style={[styles.previewTitle, { color: theme.text }]}>
            📊 {iaEventsParsed.length} Eventos detectados por IA
          </Text>
          <ScrollView style={{ maxHeight: 150 }} showsVerticalScrollIndicator={false}>
            {iaEventsParsed.map((ev) => (
              <Text key={ev.id} style={[styles.previewText, { color: theme.textSecondary }]}>
                {String(ev.minute).padStart(2, '0')}:{String(ev.second ?? 0).padStart(2, '0')} - {ev.type} ({ev.descripcion})
              </Text>
            ))}
          </ScrollView>
        </View>
      )}

      {/* LÍNEA DE TIEMPO */}
      <View style={styles.timelineContainer}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          Línea de Tiempo {events.length > 0 && `(${events.length})`}
        </Text>
        <FlatList
          data={events}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TimelineItem event={item} onEdit={handleEditEvent} onDelete={handleDeleteEvent} />
          )}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                {iaEventsParsed.length > 0 
                  ? 'Haz clic en "Guardar eventos IA" para cargarlos'
                  : 'No hay eventos. Añade uno manualmente o carga un vídeo'}
              </Text>
              {iaEventsParsed.length === 0 && (
                <TouchableOpacity style={[styles.retryBtn, { borderColor: theme.primary }]} onPress={handleAddEvent}>
                  <Text style={{ color: theme.primary, fontWeight: 'bold' }}>Añadir manual</Text>
                </TouchableOpacity>
              )}
            </View>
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
  previewCard:     { marginHorizontal: 15, marginBottom: 15, padding: 12, borderRadius: 8 },
  previewTitle:    { fontSize: 13, fontWeight: 'bold', marginBottom: 8 },
  previewText:     { fontSize: 12, marginBottom: 4, paddingLeft: 8 },
  timelineContainer: { flex: 1, paddingTop: 10 },
  sectionTitle:    { fontSize: 18, fontWeight: 'bold', marginLeft: 15, marginBottom: 15 },
  emptyState:      { alignItems: 'center', marginTop: 40 },
  emptyText:       { textAlign: 'center', fontSize: 14, paddingHorizontal: 30, marginBottom: 15 },
  retryBtn:        { paddingHorizontal: 20, paddingVertical: 8, borderWidth: 1, borderRadius: 6 },
});
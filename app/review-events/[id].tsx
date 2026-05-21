// Archivo: app/review-events/[id].tsx
import { FontAwesome } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AddEventModal, { TimelineEvent } from '../../src/components/AddEventModal';
import TimelineItem from '../../src/components/TimelineItem';
import { useTheme } from '../../src/context/ThemeContext';
import db from '../../src/services/database';

export default function ReviewEventsScreen() {
  const { theme } = useTheme();
  const { id, eventosIA } = useLocalSearchParams();
  const router = useRouter();

  const [stagedEvents, setStagedEvents] = useState<TimelineEvent[]>([]);
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [eventToEdit, setEventToEdit] = useState<TimelineEvent | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // 1. Mapear el JSON de Python a la estructura de la App
  useEffect(() => {
    if (eventosIA && typeof eventosIA === 'string') {
      try {
        const parsed = JSON.parse(eventosIA);
        const mappedEvents = parsed.map((item: any, index: number) => {
          const data = item.analisis;
          const [minutos, segundos] = item.timestamp.split(':').map(Number);
          
          // Mapeamos el resultado de la IA (gol, parada, etc.) al tipo visual de la app
          let mappedType: TimelineEvent['type'] = 'evento' as any;
          if (data.resultado === 'gol') mappedType = 'gol';
          
          return {
            id: `ia-${index}`, // ID temporal
            minute: minutos,
            second: segundos,
            type: mappedType,
            playerId: undefined, 
            playerName: data.dorsal ? `Dorsal ${data.dorsal}` : data.portero_nombre || 'Desconocido',
            playerNumber: data.dorsal || 0,
            
            // Campos extra para tu base de datos (SQL)
            tipoLanzamiento: data.situacion,
            resultadoLanzamiento: data.resultado,
            idZona: data.zona,
            descripcion: `IA: ${data.accion_zaragoza} - Sit: ${data.situacion} - Zona: ${data.zona}`,
          } as TimelineEvent;
        });
        
        setStagedEvents(mappedEvents);
      } catch (error) {
        console.error("Error parseando eventos de IA:", error);
        Alert.alert("Error", "Los datos recibidos de la IA no tienen el formato correcto.");
      }
    }
  }, [eventosIA]);

  // 2. Lógica para editar un evento en la lista temporal
  const handleEditEvent = (event: TimelineEvent) => {
    setEventToEdit(event);
    setIsAddModalVisible(true);
  };

  const handleSaveEdit = (editedEvent: TimelineEvent) => {
    setStagedEvents(prev => 
      prev.map(evt => evt.id === editedEvent.id ? editedEvent : evt)
    );
    setIsAddModalVisible(false);
    setEventToEdit(null);
  };

  // 3. Lógica para borrar un evento de la lista temporal
  const handleDeleteEvent = (event: TimelineEvent) => {
    Alert.alert(
      "Descartar evento",
      "¿Estás seguro de que quieres descartar esta jugada detectada por la IA?",
      [
        { text: "Cancelar", style: "cancel" },
        { 
          text: "Descartar", 
          style: "destructive", 
          onPress: () => {
            setStagedEvents(prev => prev.filter(evt => evt.id !== event.id));
          } 
        }
      ]
    );
  };

const handleSaveAllToDatabase = async () => {
    if (!id) return;
    setIsSaving(true);

    try {
      // Recorremos la lista y hacemos un POST por cada evento aprobado
      for (const evt of stagedEvents) {
        // Este payload ahora coincide 100% con el de MatchDetailScreen
        const payload = {
          minute: evt.minute,
          type: evt.type,
          playerId: evt.playerId,
          playerName: evt.playerName,
          playerNumber: evt.playerNumber,
          second: evt.second || 0,
          tipoLanzamiento: evt.tipoLanzamiento,
          resultadoLanzamiento: evt.resultadoLanzamiento,
          idSituacion: evt.idSituacion,
          idZona: evt.idZona,
          idEquipo: 1, // Suponiendo equipo local (Zaragoza)
          marcadorPropio: 0,
          marcadorRival: 0,
          descripcion: evt.descripcion,
        };

        // Ahora TypeScript y tu API estarán felices
        await db.addEvent(id as string, payload); 
      }
      
      Alert.alert("¡Éxito!", "Todos los eventos han sido guardados en la base de datos.");
      // Volvemos a la pantalla del partido para ver los goles
      router.replace(`/match/${id}`); 

    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Hubo un problema al guardar los eventos definitivos.");
    } finally {
      setIsSaving(false);
    }
  };
  const handleCancel = () => {
    Alert.alert(
      "Cancelar revisión",
      "Si cancelas, se perderán todos los datos detectados por la IA para este clip.",
      [
        { text: "Volver", style: "cancel" },
        { text: "Descartar todo", style: "destructive", onPress: () => router.back() }
      ]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <Text style={[styles.title, { color: theme.text }]}>Revisión de IA</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Se han detectado {stagedEvents.length} eventos. Revisa, edita o elimina antes de guardar.
        </Text>
      </View>

      {/* Lista provisional */}
      <View style={styles.listContainer}>
        <FlatList
          data={stagedEvents}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            // Reutilizamos tu TimelineItem
            <TimelineItem 
              event={item} 
              onEdit={handleEditEvent} 
              onDelete={handleDeleteEvent} 
            />
          )}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={{ padding: 20, alignItems: 'center' }}>
              <Text style={{ color: theme.textSecondary }}>No hay eventos en la lista.</Text>
            </View>
          }
        />
      </View>

      {/* Botonera de guardado final */}
      <View style={[styles.footer, { backgroundColor: theme.card, borderTopColor: theme.border }]}>
        <TouchableOpacity 
          style={[styles.button, styles.cancelButton]} 
          onPress={handleCancel}
          disabled={isSaving}
        >
          <Text style={styles.cancelButtonText}>Descartar Todo</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.button, { backgroundColor: theme.primary }]} 
          onPress={handleSaveAllToDatabase}
          disabled={isSaving || stagedEvents.length === 0}
        >
          {isSaving ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <>
              <FontAwesome name="save" size={18} color="#FFF" style={{ marginRight: 8 }} />
              <Text style={styles.saveButtonText}>Confirmar y Guardar</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Reutilizamos tu modal para editar un evento específico */}
      <AddEventModal
        visible={isAddModalVisible}
        onClose={() => {
          setIsAddModalVisible(false);
          setEventToEdit(null);
        }}
        onSave={handleSaveEdit}
        eventToEdit={eventToEdit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    borderBottomWidth: 1,
    alignItems: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
  },
  listContainer: {
    flex: 1,
    paddingTop: 10,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 15,
    borderTopWidth: 1,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 5,
  },
  cancelButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#dc3545',
  },
  cancelButtonText: {
    color: '#dc3545',
    fontWeight: 'bold',
    fontSize: 16,
  },
  saveButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 16,
  }
});
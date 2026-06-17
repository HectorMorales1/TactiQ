import { FontAwesome } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { TimelineEvent } from './AddEventModal';

type FontAwesomeIconName = React.ComponentProps<typeof FontAwesome>['name'];

interface TimeLineData {
  event: TimelineEvent,
  onEdit?: (event: TimelineEvent) => void,
  onDelete?: (event: TimelineEvent) => void
}

export default function TimelineItem({ event, onEdit, onDelete }: TimeLineData) {
  const { theme } = useTheme(); // Extraemos el tema actual
  const [showDelete, setShowDelete] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  
  const getEventStyle = (): { icon: FontAwesomeIconName; color: string; label: string } => {
    const type = event.type?.toLowerCase().trim() || '';
    
    // Eventos de lanzamiento - usar resultadoLanzamiento para especificar
    if (type === 'lanzamiento' || type === 'lanzamiento_recibido') {
      const resultado = event.resultadoLanzamiento?.toLowerCase().trim();
      if (resultado === 'gol') {
        if (type === 'lanzamiento_recibido') {
          return { icon: "soccer-ball-o", color: '#dc3545', label: 'Gol encontra' };
        } else {
          return { icon: "soccer-ball-o", color: '#28a745', label: 'Gol' }; 
        }
      }
      if (resultado === 'parada') {
        return { icon: "hand-stop-o", color: '#0066cc', label: 'Parada' };
      }
      if (resultado === 'poste') {
        return { icon: "circle", color: '#999', label: 'Poste' };
      }
      if (resultado === 'fuera') {
        return { icon: "arrow-up", color: '#666', label: 'Fuera' };
      }
      if (resultado === 'bloqueado') {
        return { icon: "shield", color: '#f0ad4e', label: 'Bloqueado' };
      }
      return { icon: "arrow-right", color: '#6c757d', label: 'Lanzamiento' };
    }
    
    // Tarjetas
    if (type === 'amarilla') {
      return { icon: "square", color: '#ffc107', label: 'T. Amarilla' };
    }
    if (type === 'roja') {
      return { icon: "square", color: '#dc3545', label: 'T. Roja' };
    }
    if (type === 'azul') {
      return { icon: "square", color: '#0099ff', label: 'T. Azul' };
    }
    
    // Exclusiones
    if (type === 'exclusion_2min') {
      return { icon: "clock-o", color: '#17a2b8', label: 'Exclusión 2m' };
    }
    
    // Acciones positivas
    if (type === 'asistencia') {
      return { icon: "share-alt", color: '#28a745', label: 'Asistencia' };
    }
    if (type === 'recuperacion') {
      return { icon: "arrow-up", color: '#17a2b8', label: 'Recuperación' };
    }
    
    // Acciones negativas
    if (type === 'perdida') {
      return { icon: "times-circle", color: '#dc3545', label: 'Pérdida' };
    }
    if (type === 'pasos') {
      return { icon: "exclamation-circle", color: '#ff6600', label: 'Pasos' };
    }
    if (type === 'dobles') {
      return { icon: "exclamation-circle", color: '#ff6600', label: 'Dobles' };
    }
    if (type === 'falta_ataque') {
      return { icon: "exclamation-circle", color: '#ff6600', label: 'Falta ataque' };
    }
    
    // Fallback
    return { icon: "circle", color: '#6c757d', label: 'Evento' };
  };

  const handleLongPress = () => {
    console.log('TimelineItem: delete pressed for', event.id);
    setShowDelete(true);
  };

  const handleDelete = () => {
    console.log('TimelineItem: confirm delete for', event.id);
    setShowConfirmDelete(true);
  };

  const styleDef = getEventStyle();

  return (
    <View style={styles.container}>
      {/* Minuto */}
      <View style={styles.timeBox}>
        <Text style={[styles.timeText, { color: theme.text }]}>{event.minute}'</Text>
      </View>

      {/* Línea tiem */}
      <View style={[styles.line, { backgroundColor: theme.border }]} />

      {/* content del evento */}
      <TouchableOpacity 
        style={[styles.contentBox, { backgroundColor: theme.card, borderColor: theme.border }]}
        onLongPress={handleLongPress}
        delayLongPress={500}
      >
        <View style={styles.eventHeader}>
          <FontAwesome name={styleDef.icon} size={16} color={styleDef.color} style={{ marginRight: 8 }} />
          <Text style={[styles.eventLabel, { color: styleDef.color }]}>{styleDef.label}</Text>
        </View>
        <Text style={[styles.playerName, { color: theme.textSecondary }]}>
          {event.playerName} (Dorsal {event.playerNumber})
        </Text>
      </TouchableOpacity>

      {/* Botones de acción */}
      <View style={styles.buttonsContainer}>
        {showDelete && onDelete && (
          <Pressable
            testID="timeline-delete-button"
            onPress={handleDelete}
            style={[styles.deleteButton, { backgroundColor: '#dc3545' }]}
            hitSlop={12}
          >
            <FontAwesome name="trash" size={18} color="#FFF" />
          </Pressable>
        )}

        {onEdit && (
          <TouchableOpacity onPress={() => onEdit(event)} style={styles.editButton}>
            <FontAwesome name="pencil" size={20} color={theme.primary} />
          </TouchableOpacity>
        )}
      </View>

      <Modal visible={showConfirmDelete} transparent animationType="fade" onRequestClose={() => setShowConfirmDelete(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setShowConfirmDelete(false)}>
          <Pressable style={[styles.confirmCard, { backgroundColor: theme.card, borderColor: theme.border }]} onPress={() => {}}>
            <Text style={[styles.confirmTitle, { color: theme.text }]}>Eliminar evento</Text>
            <Text style={[styles.confirmText, { color: theme.textSecondary }]}>¿Estás seguro de que quieres eliminar este evento?</Text>
            <View style={styles.confirmButtons}>
              <TouchableOpacity style={[styles.cancelButton, { borderColor: theme.border }]} onPress={() => setShowConfirmDelete(false)}>
                <Text style={[styles.cancelButtonText, { color: theme.text }]}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.confirmButton, { backgroundColor: '#dc3545' }]}
                onPress={() => {
                  setShowConfirmDelete(false);
                  setShowDelete(false);
                  onDelete?.(event);
                }}
              >
                <Text style={styles.confirmButtonText}>Eliminar</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    paddingHorizontal: 15,
  },
  timeBox: {
    width: 45,
    alignItems: 'center',
  },
  timeText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  line: {
    width: 2,
    height: '150%',
    marginHorizontal: 10,
  },
  contentBox: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  eventHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  eventLabel: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  playerName: {
    fontSize: 16,
  },
  buttonsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 5,
  },
  deleteButton: {
    padding: 10,
    borderRadius: 6,
    marginRight: 5,
    elevation: 10,
    zIndex: 10,
  },
  editButton: {
    padding: 10,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  confirmCard: {
    width: '100%',
    maxWidth: 340,
    borderRadius: 14,
    borderWidth: 1,
    padding: 18,
  },
  confirmTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  confirmText: {
    fontSize: 15,
    marginBottom: 16,
  },
  confirmButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  cancelButton: {
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  cancelButtonText: {
    fontWeight: '600',
  },
  confirmButton: {
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  confirmButtonText: {
    color: '#FFF',
    fontWeight: '700',
  }
});

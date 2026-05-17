// Archivo: src/components/TimelineItem.tsx
import { FontAwesome } from '@expo/vector-icons';
import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../context/ThemeContext'; // Importamos el contexto global
import { TimelineEvent } from './AddEventModal';

type FontAwesomeIconName = React.ComponentProps<typeof FontAwesome>['name'];

interface TimeLineData {
  event: TimelineEvent,
  onEdit: (event: TimelineEvent) => void,
  onDelete?: (event: TimelineEvent) => void
}

export default function TimelineItem({ event, onEdit, onDelete }: TimeLineData) {
  const { theme } = useTheme(); // Extraemos el tema actual

  const [showDelete, setShowDelete] = useState(false);
  // Función para devolver el icono y color según el tipo de evento
  const getEventStyle = (): { icon: FontAwesomeIconName; color: string; label: string } => {
    switch (event.type) {
      case 'gol':
        return { icon: "soccer-ball-o", color: '#28a745', label: 'Gol' };
      case 'amarilla':
        return { icon: "square", color: '#ffc107', label: 'T. Amarilla' };
      case 'roja':
        return { icon: "square", color: '#dc3545', label: 'T. Roja' };
      case '2min':
        return { icon: "clock-o", color: '#17a2b8', label: 'Exclusión 2m' };
      default:
        return { icon: "circle", color: '#6c757d', label: 'Evento' };
    }
  };

  const handleLongPress = () => {
    setShowDelete(true);
  };

  const handleDelete = () => {
    setShowDelete(false);
    if (onDelete) {
      onDelete(event);
    }
  };

  const styleDef = getEventStyle();

  return (
    <View style={styles.container}>
      {/* Minuto */}
      <View style={styles.timeBox}>
        <Text style={[styles.timeText, { color: theme.text }]}>{event.minute}'</Text>
      </View>

      {/* Línea conectora adaptada al tema */}
      <View style={[styles.line, { backgroundColor: theme.border }]} />

      {/* Contenido del evento con caja adaptada */}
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
          <TouchableOpacity 
            onPress={handleDelete} 
            style={[styles.deleteButton, { backgroundColor: '#dc3545' }]}
          >
            <FontAwesome name="trash" size={18} color="#FFF" />
          </TouchableOpacity>
        )}
        
        <TouchableOpacity onPress={() => onEdit(event)} style={styles.editButton}>
          <FontAwesome name="pencil" size={20} color={theme.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ESTILOS: He quitado todos los colores fijos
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
  editButton: {
    padding: 10,
  },
  deleteButton: {
    padding: 10,
    borderRadius: 6,
    marginRight: 5,
  }
});

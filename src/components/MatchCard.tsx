import React, { useState } from 'react';
import { Image, Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

interface MatchData {
  match: { 
    id_partido : number,
    local_nombre: string,
    rival_nombre: string,
    local_logo: string,
    rival_logo: string,
    status: string,
    fecha : string | Date | null,
    score_local?: number,
    score_rival?: number
  },
  onPress: () => void,
  onDelete?: (matchId: number) => void
}

export default function MatchCard({ match, onPress, onDelete }: MatchData) {
  const { theme } = useTheme();
  const [showDelete, setShowDelete] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  // Cambiar la fecha por si los partidos aun no tienen fecha asignada
  let dateString = "TBD"; // Texto por defecto (To Be Determined)
  let timeString = "--:--";

  const isDateObject = match.fecha instanceof Date;
  const isValidStringDate = typeof match.fecha === 'string' && !match.fecha.startsWith('0001');

  if ((isDateObject || isValidStringDate) && match.fecha) {
    const dateObj = isDateObject ? (match.fecha as Date) : new Date(match.fecha as string);
    
    // Si la fecha es válida para JS
    if (!isNaN(dateObj.getTime())) {
      dateString = dateObj.toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: '2-digit',
      });
      
      timeString = dateObj.toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    }
  }

  const handleLongPress = () => {
    console.log('MatchCard: delete pressed for', match.id_partido);
    setShowDelete(true);
  };

  const handleDelete = () => {
    console.log('MatchCard: confirm delete for', match.id_partido);
    setShowConfirmDelete(true);
  };

  const renderCenterContent = () => {
    // Si el partido ya se jugó
    if (match.status === 'played') {
      return (
        <View style={styles.centerWrapper}>
          <Text style={[styles.scoreText, { color: theme.text }]}>
            {match.score_local ?? 0}  -  {match.score_rival ?? 0}
          </Text>
          <Text style={[styles.dateTextSmall, { color: theme.textSecondary }]}>
            {dateString}
          </Text>
        </View>
      );
    } 
    // Si es el próximo partido con hora confirmada
    else if (match.status === 'next') {
      return (
        <View style={styles.centerWrapper}>
          <Text style={[styles.timeText, { color: theme.text }]}>{timeString}</Text>
          <Text style={[styles.dateTextSmall, { color: theme.textSecondary, marginTop: 4 }]}>
            {dateString}
          </Text>
        </View>
      );
    } 
    // Para partidos programados a futuro sin fecha/hora exacta
    else {
      return (
        <View style={styles.centerWrapper}>
          <Text style={[styles.futureText, { color: theme.textSecondary }]}>--</Text>
          <Text style={[styles.dateTextSmall, { color: theme.textSecondary, marginTop: 4 }]}>
            {dateString}
          </Text>
        </View>
      );
    }
  };

  return (
    <View style={styles.cardWrapper}>
      <TouchableOpacity 
        style={[styles.cardContainer, { backgroundColor: theme.card, borderColor: theme.border }]} 
        onPress={onPress}
        onLongPress={handleLongPress}
        delayLongPress={500}
      >
        {/* Equipo Local */}
        <View style={styles.teamSide}>
          <Image source={{ uri: match.local_logo || 'https://via.placeholder.com/45' }} style={styles.logo} />
          <Text numberOfLines={1} style={[styles.teamName, { color: theme.text }]}>
              {match.local_nombre}
          </Text>
        </View>
        
        {/* Centro dinámico */}
        <View style={styles.centerContainer}>
          {renderCenterContent()}
        </View>

        {/* Equipo Rival */}
        <View style={styles.teamSide}>
          <Image source={{ uri: match.rival_logo || 'https://via.placeholder.com/45' }} style={styles.logo} />
          <Text numberOfLines={1} style={[styles.teamName, { color: theme.text }]}>
              {match.rival_nombre}
          </Text>
        </View>
      </TouchableOpacity>

      {showDelete && onDelete && (
        <Pressable
          testID="match-delete-button"
          style={[styles.deleteButton, { backgroundColor: '#dc3545' }]}
          onPress={handleDelete}
          hitSlop={12}
        >
          <FontAwesome name="trash" size={18} color="#FFF" />
        </Pressable>
      )}

      <Modal visible={showConfirmDelete} transparent animationType="fade" onRequestClose={() => setShowConfirmDelete(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setShowConfirmDelete(false)}>
          <Pressable style={[styles.confirmCard, { backgroundColor: theme.card, borderColor: theme.border }]} onPress={() => {}}>
            <Text style={[styles.confirmTitle, { color: theme.text }]}>Eliminar partido</Text>
            <Text style={[styles.confirmText, { color: theme.textSecondary }]}>¿Estás seguro de que quieres eliminar este partido?</Text>
            <View style={styles.confirmButtons}>
              <TouchableOpacity style={[styles.cancelButton, { borderColor: theme.border }]} onPress={() => setShowConfirmDelete(false)}>
                <Text style={[styles.cancelButtonText, { color: theme.text }]}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.confirmButton, { backgroundColor: '#dc3545' }]}
                onPress={() => {
                  setShowConfirmDelete(false);
                  setShowDelete(false);
                  onDelete?.(match.id_partido);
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
  cardWrapper: {
    position: 'relative',
    marginBottom: 12,
    overflow: 'visible',
  },
  cardContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  teamSide: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 45,
    height: 45,
    resizeMode: 'contain',
    marginBottom: 6,
  },
  teamName: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
  centerContainer: {
    flex: 1.2, // Un poco más de espacio al centro para que no choquen los nombres
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerWrapper: {
    alignItems: 'center',
  },
  scoreText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  timeText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  futureText: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  dateTextSmall: {
    fontSize: 12,
    fontWeight: '400',
  },
  deleteButton: {
    position: 'absolute',
    right: 10,
    top: 10,
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 10,
    zIndex: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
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
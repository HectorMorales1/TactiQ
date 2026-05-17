import React, { useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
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
    setShowDelete(true);
  };

  const handleDelete = () => {
    setShowDelete(false);
    if (onDelete) {
      onDelete(match.id_partido);
    }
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

      {/* Botón de eliminar (aparece con long press) */}
      {showDelete && onDelete && (
        <TouchableOpacity 
          style={[styles.deleteButton, { backgroundColor: '#dc3545' }]}
          onPress={handleDelete}
        >
          <FontAwesome name="trash" size={18} color="#FFF" />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  cardWrapper: {
    position: 'relative',
    marginBottom: 12,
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
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  }
});
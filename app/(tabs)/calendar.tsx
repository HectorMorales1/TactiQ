import { FontAwesome } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, Image, Modal, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../src/context/ThemeContext';
import db from '../../src/services/database';

type Team = {
  id: string;
  nombre: string;
  logo?: string;
};

export default function AddMatchScreen() {
  const { theme } = useTheme();
  const router = useRouter();

  const [teams, setTeams] = useState<Team[]>([]);
  const [localTeam, setLocalTeam] = useState<Team>({ id: '13', nombre: 'Balonmano Zaragoza', logo: '' });
  const [rivalTeam, setRivalTeam] = useState<Team>({ id: '0', nombre: 'Seleccionar Rival', logo: '' });
  const [fecha, setFecha] = useState('');
  const [hora, setHora] = useState('');

  const [errors, setErrors] = useState({ rival: false, fecha: '', hora: '', sameTeam: false });

  const [modalVisible, setModalVisible] = useState(false);
  const [selectingFor, setSelectingFor] = useState<'local' | 'rival'>('rival');
  const [searchQuery, setSearchQuery] = useState('');

  const [date, setDate] = useState(new Date());
  const [tempDate, setTempDate] = useState(new Date());

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

// Formateadores para mostrar la fecha y hora en el formato deseado (DD/MM/YYYY y HH:MM)
  const formatDateDisplay = (d: Date) => {
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const formatTimeDisplay = (d: Date) => {
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  // Formato YYYY-MM-DD que requiere <input type="date">
  const toInputDateValue = (d: Date) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

// para los de iOS y Android
  const onChangeDate = (event: any, selectedDate?: Date) => {
    if (event.type === 'dismissed') { setShowDatePicker(false); return; }
    if (selectedDate) setTempDate(selectedDate);
    if (event.type === 'set') {
      const confirmed = selectedDate ?? tempDate;
      setDate(confirmed);
      setShowDatePicker(false);
      setFecha(formatDateDisplay(confirmed));
      if (errors.fecha !== '') setErrors({ ...errors, fecha: '' });
    }
  };

  const onChangeTime = (event: any, selectedTime?: Date) => {
    if (event.type === 'dismissed') { setShowTimePicker(false); return; }
    if (selectedTime) setTempDate(selectedTime);
    if (event.type === 'set') {
      const confirmed = selectedTime ?? tempDate;
      setDate(confirmed);
      setShowTimePicker(false);
      setHora(formatTimeDisplay(confirmed));
      if (errors.hora !== '') setErrors({ ...errors, hora: '' });
    }
  };
//en web usamos los de HTML
  const onWebDateChange = (e: any) => {
    const val = e.target.value; // "YYYY-MM-DD"
    if (!val) return;
    const [year, month, day] = val.split('-');
    const newDate = new Date(date);
    newDate.setFullYear(Number(year), Number(month) - 1, Number(day));
    setDate(newDate);
    setFecha(`${day}/${month}/${year}`);
    if (errors.fecha !== '') setErrors({ ...errors, fecha: '' });
  };
  const onWebTimeChange = (e: any) => {
    const val = e.target.value; // "HH:MM"
    if (!val) return;
    const [hours, minutes] = val.split(':');
    const newDate = new Date(date);
    newDate.setHours(Number(hours), Number(minutes));
    setDate(newDate);
    setHora(val);
    if (errors.hora !== '') setErrors({ ...errors, hora: '' });
  };

  useEffect(() => {
    let mounted = true;
    async function loadTeams() {
      const remote = await db.getTeams();
      if (!mounted) return;
      if (remote.length > 0) {
        setTeams(remote);
        const zaragoza = remote.find((team) => (team.nombre || '').toLowerCase().includes('zaragoza')) || remote[0];
        if (zaragoza) setLocalTeam(zaragoza);
      }
    }
    loadTeams();
    return () => { mounted = false; };
  }, []);

  const swapTeams = () => {
    const temp = localTeam;
    setLocalTeam(rivalTeam);
    setRivalTeam(temp);
    setErrors({ ...errors, rival: false, sameTeam: false });
  };

  const openSelector = (side: 'local' | 'rival') => {
    setSelectingFor(side);
    setSearchQuery('');
    setModalVisible(true);
  };

  const selectTeam = (team: any) => {
    if (selectingFor === 'local') { setLocalTeam(team); }
    else { setRivalTeam(team); setErrors({ ...errors, rival: false, sameTeam: false }); }
    setModalVisible(false);
  };

  const filteredTeams = useMemo(() => {
    return teams.filter(t => t.nombre.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [searchQuery, teams]);

  const parseTeamId = (teamId: string) => {
    const parsed = Number(teamId);
    return Number.isNaN(parsed) ? null : parsed;
  };

  const handleSave = async () => {
    let hasError = false;
    const newErrors = { rival: false, fecha: '', hora: '', sameTeam: false };

    if (rivalTeam.id === '0') { newErrors.rival = true; hasError = true; }
    if (localTeam.id === rivalTeam.id && rivalTeam.id !== '0') { newErrors.sameTeam = true; hasError = true; }

    const fechaTrim = fecha.trim();
    if (!fechaTrim) {
      newErrors.fecha = 'Rellena este campo'; hasError = true;
    } else {
      const fechaRegex = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[012])\/\d{4}$/;
      if (!fechaRegex.test(fechaTrim)) { newErrors.fecha = 'Formato inválido (Ej: 25/02/2026)'; hasError = true; }
    }

    const horaTrim = hora.trim();
    if (!horaTrim) {
      newErrors.hora = 'Rellena este campo'; hasError = true;
    } else {
      const horaRegex = /^([01][0-9]|2[0-3]):[0-5][0-9]$/;
      if (!horaRegex.test(horaTrim)) { newErrors.hora = 'Formato inválido (Ej: 18:00)'; hasError = true; }
    }

    if (hasError) {
      setErrors(newErrors);
      if (newErrors.sameTeam) { Alert.alert('Error de equipos', 'El equipo local y el visitante no pueden ser el mismo.'); }
      else { Alert.alert('Formulario incompleto', 'Por favor, corrige los campos marcados en rojo.'); }
      return;
    }

    const idEquipoLocal = parseTeamId(localTeam.id);
    const idEquipoVisitante = parseTeamId(rivalTeam.id);
    if (!idEquipoLocal || !idEquipoVisitante) {
      Alert.alert('Error', 'No se pudo convertir el ID de los equipos para guardar el partido.');
      return;
    }

    const created = await db.addMatch({
      idEquipoLocal, idEquipoVisitante,
      fecha: fecha.trim(), hora: hora.trim(),
      condicion: idEquipoLocal === 13 ? 'local' : 'visitante',
    });

    if (!created) { Alert.alert('Error', 'No se pudo guardar el partido en la API.'); return; }

    Alert.alert('¡Éxito!', 'Partido programado correctamente.');
    setFecha(''); setHora('');
    setRivalTeam({ id: '0', nombre: 'Seleccionar Rival', logo: '' });
    setErrors({ rival: false, fecha: '', hora: '', sameTeam: false });
    router.replace('/');
  };

  const isWeb = Platform.OS === 'web';

  const normalizeLogoUri = (logo?: string) => {
    if (!logo) return undefined;
    const trimmed = logo.trim();
    if (!trimmed) return undefined;
    if (/^\/\//.test(trimmed)) return `https:${trimmed}`;
    if (/^https?:\/\//i.test(trimmed) || /^data:/i.test(trimmed)) {
      try {
        return encodeURI(trimmed);
      } catch {
        return trimmed;
      }
    }
    try {
      return encodeURI(trimmed);
    } catch {
      return trimmed;
    }
  };

  const TeamLogo = ({ uri, size }: { uri?: string; size: number }) => {
    const [failed, setFailed] = useState(false);

    useEffect(() => {
      setFailed(false);
    }, [uri]);

    const normalized = normalizeLogoUri(uri);
    if (!normalized || failed) {
      return (
        <View style={[styles.placeholderLogo, { width: size, height: size, borderRadius: size / 2, borderColor: theme.border, backgroundColor: theme.background }]}> 
          <Text style={{ color: theme.text }}>?</Text>
        </View>
      );
    }

    return (
      <Image
        source={{ uri: normalized }}
        style={[styles.logoImg, { width: size, height: size }]}
        onError={() => {
          console.warn('Team logo failed to load:', normalized);
          setFailed(true);
        }}
      />
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>

      {/* SECTOR DE EQUIPOS */}
      <View style={[styles.matchHeader, { backgroundColor: theme.card }]}>
        <TouchableOpacity style={styles.teamBox} onPress={() => openSelector('local')}>
          <Text style={[styles.teamTitle, { color: theme.textSecondary }]}>Local</Text>
          <View style={[styles.logoCircle, { borderColor: errors.sameTeam ? '#ff4d4d' : theme.border }]}>
            <TeamLogo uri={localTeam.logo} size={70} />
          </View>
          <Text style={[styles.teamLabel, { color: theme.text }]} numberOfLines={1}>{localTeam.nombre}</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={swapTeams} style={[styles.swapBtn, { backgroundColor: theme.background }]}>
          <FontAwesome name="exchange" size={20} color={theme.primary} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.teamBox} onPress={() => openSelector('rival')}>
          <Text style={[styles.teamTitle, { color: theme.textSecondary }]}>Visitante</Text>
          <View style={[styles.logoCircle, { borderColor: errors.rival || errors.sameTeam ? '#ff4d4d' : theme.border, borderWidth: errors.rival || errors.sameTeam ? 3 : 2 }]}>
            <TeamLogo uri={rivalTeam.logo} size={70} />
          </View>
          <Text style={[styles.teamLabel, { color: errors.rival ? '#ff4d4d' : theme.text }]} numberOfLines={1}>{rivalTeam.nombre}</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.formContainer, { backgroundColor: theme.card }]}>

        {/* ── FECHA ── */}
        <View style={styles.labelRow}>
          <Text style={[styles.label, { color: theme.text }]}>Fecha:</Text>
          {errors.fecha !== '' && <Text style={styles.errorText}>{errors.fecha}</Text>}
        </View>

        {isWeb ? (
          <View style={[styles.input, {
            borderColor: errors.fecha !== '' ? theme.error : theme.border,
            borderWidth: errors.fecha !== '' ? 2 : 1,
            borderStyle: 'solid', borderRadius: 8, justifyContent: 'center',
          }]}>
            <input
              type="date"
              value={fecha ? toInputDateValue(date) : ''}
              onChange={onWebDateChange}
              style={{
                border: 'none', outline: 'none', background: 'transparent',
                color: fecha ? theme.text : theme.textSecondary,
                fontSize: 16, width: '100%', cursor: 'pointer', padding: 0,
              }}
            />
          </View>
          ) : (
            // si no es web
            <TouchableOpacity
              style={[styles.input, { borderColor: errors.fecha !== '' ? theme.error : theme.border, borderWidth: errors.fecha !== '' ? 2 : 1, justifyContent: 'center' }]}
              onPress={() => { setTempDate(date); setShowDatePicker(true); }}
            >
              <Text style={{ color: fecha ? theme.text : theme.textSecondary }}>
                {fecha || 'Seleccionar fecha'}
              </Text>
            </TouchableOpacity>
          )
        }

        {/* ── HORA ── */}
        <View style={styles.labelRow}>
          <Text style={[styles.label, { color: theme.text }]}>Hora:</Text>
          {errors.hora !== '' && <Text style={styles.errorText}>{errors.hora}</Text>}
        </View>

        {isWeb ? (
          // WEB
          <View style={[styles.input, {
            borderColor: errors.hora !== '' ? theme.error : theme.border,
            borderWidth: errors.hora !== '' ? 2 : 1,
            borderStyle: 'solid', borderRadius: 8, justifyContent: 'center',
          }]}>
            <input
              type="time"
              value={hora || ''}
              onChange={onWebTimeChange}
              style={{
                border: 'none', outline: 'none', background: 'transparent',
                color: hora ? theme.text : theme.textSecondary,
                fontSize: 16, width: '100%', cursor: 'pointer', padding: 0,
              }}
            />
          </View>
        ) : (
          // iOS ANDROID
          <TouchableOpacity
            style={[styles.input, { borderColor: errors.hora !== '' ? theme.error : theme.border, borderWidth: errors.hora !== '' ? 2 : 1, justifyContent: 'center' }]}
            onPress={() => { setTempDate(date); setShowTimePicker(true); }}
          >
            <Text style={{ color: hora ? theme.text : theme.textSecondary }}>
              {hora || 'Seleccionar hora'}
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={[styles.saveBtn, { backgroundColor: theme.primary }]} onPress={handleSave}>
          <Text style={styles.saveBtnText}>Guardar partido</Text>
        </TouchableOpacity>
      </View>

      {/* SELECTOR DE EQUIPO */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Seleccionar Equipo</Text>
            <View style={[styles.searchBar, { backgroundColor: theme.background }]}>
              <FontAwesome name="search" size={16} color={theme.textSecondary} />
              <TextInput
                placeholder="Buscar equipo..."
                placeholderTextColor={theme.textSecondary}
                style={[styles.searchInput, { color: theme.text }]}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>
            <FlatList
              data={filteredTeams}
              numColumns={3}
              keyExtractor={(item) => item.id}
              style={styles.teamGrid}
              contentContainerStyle={styles.teamGridContent}
              showsVerticalScrollIndicator={true}
              renderItem={({ item }) => (
                <TouchableOpacity style={styles.gridItem} onPress={() => selectTeam(item)}>
                  <TeamLogo uri={item.logo} size={50} />
                  <Text style={[styles.gridText, { color: theme.text }]} numberOfLines={2}>{item.nombre || 'Sin nombre'}</Text>
                </TouchableOpacity>
              )}
              ListEmptyComponent={() => (
                <View style={{ padding: 20, alignItems: 'center' }}>
                  <Text style={{ color: theme.textSecondary, marginBottom: 10 }}>No hay equipos disponibles.</Text>
                  <TouchableOpacity onPress={() => {
                    (async () => {
                      const remote = await db.getTeams();
                      setTeams(remote);
                      const zaragoza = remote.find((team) => (team.nombre || '').toLowerCase().includes('zaragoza')) || remote[0];
                      if (zaragoza) setLocalTeam(zaragoza);
                    })();
                  }}>
                    <Text style={{ color: theme.primary, fontWeight: '600' }}>Reintentar</Text>
                  </TouchableOpacity>
                </View>
              )}
            />
            <TouchableOpacity style={styles.closeBtn} onPress={() => setModalVisible(false)}>
              <Text style={{ color: theme.primary, fontWeight: 'bold' }}>Cerrar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/*solo iOS y Android */}
      {!isWeb && (
        <Modal visible={showDatePicker} animationType="slide" transparent>
          <View style={styles.pickerOverlay}>
            <View style={[styles.pickerSheet, { backgroundColor: theme.card }]}>
              <Text style={[styles.pickerTitle, { color: theme.text }]}>Seleccionar Fecha</Text>
              <DateTimePicker
                value={tempDate}
                mode="date"
                // "nline en iOS
                // spinner en Android
                onChange={(event, selectedDate) => {
                  if (selectedDate) setTempDate(selectedDate);
                }}
                textColor={theme.text}
                accentColor={theme.primary}
                style={Platform.OS === 'ios' ? { width: '100%' } : { width: '100%' }}
              />
              <TouchableOpacity
                style={[styles.pickerConfirmBtn, { backgroundColor: theme.primary }]}
                onPress={() => {
                  setDate(tempDate);
                  setFecha(
                    `${String(tempDate.getDate()).padStart(2, '0')}/${String(tempDate.getMonth() + 1).padStart(2, '0')}/${tempDate.getFullYear()}`
                  );
                  if (errors.fecha !== '') setErrors({ ...errors, fecha: '' });
                  setShowDatePicker(false);
                }}
              >
                <Text style={styles.pickerConfirmText}>Confirmar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.pickerCancelBtn} onPress={() => setShowDatePicker(false)}>
                <Text style={[styles.pickerCancelText, { color: theme.textSecondary }]}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}

      {!isWeb && (
        <Modal visible={showTimePicker} animationType="slide" transparent>
          <View style={styles.pickerOverlay}>
            <View style={[styles.pickerSheet, { backgroundColor: theme.card }]}>
              <Text style={[styles.pickerTitle, { color: theme.text }]}> Seleccionar Hora</Text>
              <DateTimePicker
                value={tempDate}
                mode="time"
                is24Hour={true}
                display={Platform.OS === 'ios' ? 'spinner' : 'spinner'}
                onChange={(event, selectedTime) => {
                  if (selectedTime) setTempDate(selectedTime);
                }}
                textColor={theme.text}
                accentColor={theme.primary}
                style={{ width: '100%' }}
              />
              <TouchableOpacity
                style={[styles.pickerConfirmBtn, { backgroundColor: theme.primary }]}
                onPress={() => {
                  setDate(tempDate);
                  setHora(
                    `${String(tempDate.getHours()).padStart(2, '0')}:${String(tempDate.getMinutes()).padStart(2, '0')}`
                  );
                  if (errors.hora !== '') setErrors({ ...errors, hora: '' });
                  setShowTimePicker(false);
                }}
              >
                <Text style={styles.pickerConfirmText}>Confirmar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.pickerCancelBtn} onPress={() => setShowTimePicker(false)}>
                <Text style={[styles.pickerCancelText, { color: theme.textSecondary }]}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  matchHeader: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', padding: 20, borderRadius: 15, marginBottom: 20 },
  teamBox: { alignItems: 'center', width: '40%' },
  teamTitle: { fontSize: 12, fontWeight: 'bold', marginBottom: 8, textTransform: 'uppercase' },
  logoCircle: { width: 70, height: 70, borderRadius: 35, borderWidth: 2, justifyContent: 'center', alignItems: 'center', overflow: 'hidden', backgroundColor: '#f0f0f0' },
  logoImg: { width: '100%', height: '100%', resizeMode: 'contain' },
  placeholderLogo: { width: 50, height: 50, borderRadius: 25, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
  teamLabel: { marginTop: 8, fontSize: 13, fontWeight: '600', textAlign: 'center' },
  swapBtn: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', elevation: 2 },
  formContainer: { padding: 20, borderRadius: 15 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 8 },
  label: { fontSize: 16, fontWeight: 'bold' },
  errorText: { color: '#ff4d4d', fontSize: 12, fontWeight: 'bold' },
  input: { minHeight: 48, borderRadius: 8, paddingHorizontal: 15, fontSize: 16, marginBottom: 15 },
  saveBtn: { minHeight: 50, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginTop: 15 },
  saveBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600', letterSpacing: 0.5 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, minHeight: '70%', maxHeight: '90%', flex: 1 },
  teamGrid: { flex: 1 },
  teamGridContent: { paddingBottom: 20 },
  gridItem: { width: '33%', alignItems: 'center', marginBottom: 20, padding: 5 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15, textAlign: 'center' },
  searchBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, borderRadius: 10, marginBottom: 20 },
  searchInput: { flex: 1, padding: 10, marginLeft: 10 },
  gridLogo: { width: 50, height: 50, resizeMode: 'contain', marginBottom: 5 },
  gridText: { fontSize: 11, textAlign: 'center' },
  closeBtn: { alignItems: 'center', padding: 15, marginTop: 10 },
  pickerOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  pickerSheet: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, paddingBottom: 40, alignItems: 'center' },
  pickerTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  pickerConfirmBtn: { width: '100%', paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 10 },
  pickerConfirmText: { color: '#FFF', fontSize: 16, fontWeight: '600' },
  pickerCancelBtn: { width: '100%', paddingVertical: 12, alignItems: 'center', marginTop: 6 },
  pickerCancelText: { fontSize: 15 },
});

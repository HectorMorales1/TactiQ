import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
<<<<<<< HEAD
=======
  Alert,
>>>>>>> 5759f6c1dac67f7b2aa7470437d2227c0b44aef6
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import db from '../services/database';

<<<<<<< HEAD
// ─── Tipos según Eventos_Partido ──────────────────────────────────────────────
=======
// ─── Tipos según Eventos_Partido ────────
>>>>>>> 5759f6c1dac67f7b2aa7470437d2227c0b44aef6

export type TipoEvento =
  | 'lanzamiento'
  | 'lanzamiento_recibido'
  | 'exclusion_2min'
  | 'amarilla'
  | 'roja'
  | 'azul'
  | 'asistencia'
  | 'recuperacion'
  | 'perdida'
  | 'pasos'
  | 'dobles'
  | 'falta_ataque';

export type TipoLanzamiento = 'm9' | 'm7' | 'extremo' | 'm6' | 'contraataque';
export type ResultadoLanzamiento = 'gol' | 'parada' | 'poste' | 'fuera' | 'bloqueado';

export type TimelineEvent = {
  id: string;
  minute: number;
  second?: number;
  type: TipoEvento;
  tipoLanzamiento?: TipoLanzamiento;
  resultadoLanzamiento?: ResultadoLanzamiento;
  playerId?: number;
  playerName: string;
  playerNumber: number;
  idSituacion?: number;
  idZona?: number;
  idEquipo?: number;
  marcadorPropio?: number;
  marcadorRival?: number;
  descripcion?: string;
};

type AddEventModalProps = {
  visible: boolean;
  onClose: () => void;
  onSave: (event: TimelineEvent) => Promise<boolean>;
  eventToEdit?: TimelineEvent | null;
};

type Player = { id: string; nombre: string; dorsal?: number; esPortero?: boolean };

const mockPlayers: Player[] = [
  // Porteros
  { id: '66', nombre: 'Alejandro Sanz Del Río', dorsal: 66, esPortero: true },
  { id: '97', nombre: 'Isaac Popa',             dorsal: 97, esPortero: true },
  // Campo
  { id: '11', nombre: 'Álex Plaza Jiménez',     dorsal: 11, esPortero: false },
  { id: '13', nombre: 'Rafael Val Claramunt',   dorsal: 13, esPortero: false },
  { id: '18', nombre: 'Joel Romero Ramiro',     dorsal: 18, esPortero: false },
  { id: '15', nombre: 'Marcos Andrés Ara',      dorsal: 15, esPortero: false },
  { id: '8',  nombre: 'Juan Martínez Córdova',  dorsal: 8,  esPortero: false },
  { id: '37', nombre: 'Jon Ander Iribar',       dorsal: 37, esPortero: false },
  { id: '2',  nombre: 'Sergio Wagner',          dorsal: 2,  esPortero: false },
  { id: '35', nombre: 'Miguel Lanero',          dorsal: 35, esPortero: false },
  { id: '71', nombre: 'Diego Monzón',           dorsal: 71, esPortero: false },
  { id: '42', nombre: 'Bruno Della Ratta',      dorsal: 42, esPortero: false },
  { id: '10', nombre: 'Daniel Villén',          dorsal: 10, esPortero: false },
  { id: '19', nombre: 'Mario Hernández',        dorsal: 19, esPortero: false },
  { id: '77', nombre: 'Álvaro del Valle',       dorsal: 77, esPortero: false },
  { id: '7',  nombre: 'Álvaro Cendoya',         dorsal: 7,  esPortero: false },
  { id: '17', nombre: 'Jorge Ortega',           dorsal: 17, esPortero: false },
  { id: '58', nombre: 'Álvaro Acosta',          dorsal: 58, esPortero: false },
  { id: '27', nombre: 'Daniel Sanjuán',         dorsal: 27, esPortero: false },
];

<<<<<<< HEAD
// ─── Categorías de eventos ────────────────────────────────────────────────────
=======
//  Categorias de evnetos u sus opciones
>>>>>>> 5759f6c1dac67f7b2aa7470437d2227c0b44aef6

const EVENT_CATEGORIES: {
  label: string;
  icon: string;
  events: { id: TipoEvento; label: string; color: string }[];
}[] = [
  {
    label: 'Lanzamiento',
    icon: '🤾',
    events: [
      { id: 'lanzamiento',          label: 'Lanzamiento campo',          color: '#0d6efd' },
      { id: 'lanzamiento_recibido', label: 'Lanzamiento recibido (gol enemigo)', color: '#6610f2' },
    ],
  },
  {
    label: 'Sanciones',
    icon: '🟨',
    events: [
      { id: 'amarilla',     label: 'Tarjeta amarilla', color: '#ffc107' },
      { id: 'exclusion_2min', label: 'Exclusión 2 min', color: '#17a2b8' },
      { id: 'roja',         label: 'Tarjeta roja',    color: '#dc3545' },
      { id: 'azul',         label: 'Tarjeta azul',    color: '#0dcaf0' },
    ],
  },
  {
<<<<<<< HEAD
    label: 'Valoración +',
    icon: '✅',
=======
    label: 'Valoración positiva',
    icon: '+',
>>>>>>> 5759f6c1dac67f7b2aa7470437d2227c0b44aef6
    events: [
      { id: 'asistencia',   label: 'Asistencia',   color: '#28a745' },
      { id: 'recuperacion', label: 'Recuperación', color: '#20c997' },
    ],
  },
  {
<<<<<<< HEAD
    label: 'Valoración –',
    icon: '❌',
=======
    label: 'Valoración negativa',
    icon: '-',
>>>>>>> 5759f6c1dac67f7b2aa7470437d2227c0b44aef6
    events: [
      { id: 'perdida',       label: 'Pérdida de balón', color: '#fd7e14' },
      { id: 'pasos',         label: 'Pasos',            color: '#e83e8c' },
      { id: 'dobles',        label: 'Dobles',           color: '#e83e8c' },
      { id: 'falta_ataque',  label: 'Falta en ataque',  color: '#e83e8c' },
    ],
  },
];

const TIPO_LANZAMIENTO_OPTIONS: { id: TipoLanzamiento; label: string }[] = [
  { id: 'm9',          label: '9 metros'          },
  { id: 'm7',          label: '7 metros (penalti)'},
  { id: 'extremo',     label: 'Extremo'           },
  { id: 'm6',          label: '6 metros / Pivote' },
  { id: 'contraataque',label: 'Contraataque'      },
];

const RESULTADO_OPTIONS: { id: ResultadoLanzamiento; label: string; color: string }[] = [
  { id: 'gol',       label: 'Gol',       color: '#28a745' },
  { id: 'parada',    label: 'Parada',    color: '#dc3545' },
  { id: 'poste',     label: 'Poste',     color: '#ffc107' },
  { id: 'fuera',     label: 'Fuera',     color: '#6c757d' },
  { id: 'bloqueado', label: 'Bloqueado', color: '#17a2b8' },
];

const SITUACION_OPTIONS = [
  { id: 1, label: 'Ataque posicional igualdad'    },
  { id: 2, label: 'Ataque posicional superioridad'},
  { id: 3, label: 'Ataque posicional inferioridad'},
  { id: 4, label: 'Contraataque'                  },
  { id: 5, label: 'Balance defensivo'             },
];

<<<<<<< HEAD
// Zona portería: cuadrícula 3x3 — id_zona 1-9
=======
// hacemos el map pa la porteria con flechas 
>>>>>>> 5759f6c1dac67f7b2aa7470437d2227c0b44aef6
const ZONA_LABELS: Record<number, string>  = { 1:'↖', 2:'↑', 3:'↗', 4:'←', 5:'·', 6:'→', 7:'↙', 8:'↓', 9:'↘' };
const ZONA_NAMES:  Record<number, string>  = {
  1:'Palo izq. arriba',  2:'Centro arriba',    3:'Palo der. arriba',
  4:'Palo izq. medio',   5:'Centro',           6:'Palo der. medio',
  7:'Palo izq. abajo',   8:'Centro abajo',     9:'Palo der. abajo',
};

<<<<<<< HEAD
// ─── Helpers ──────────────────────────────────────────────────────────────────

=======
>>>>>>> 5759f6c1dac67f7b2aa7470437d2227c0b44aef6
function needsLanzamiento(tipo: TipoEvento | ''): boolean {
  return tipo === 'lanzamiento' || tipo === 'lanzamiento_recibido';
}

function getEventMeta(tipo: TipoEvento | ''): { color: string; label: string } {
  for (const cat of EVENT_CATEGORIES) {
    const ev = cat.events.find((e) => e.id === tipo);
    if (ev) return { color: ev.color, label: ev.label };
  }
  return { color: '#0d6efd', label: tipo };
}

<<<<<<< HEAD
// ─── Componente ───────────────────────────────────────────────────────────────
=======
//  Componente 
>>>>>>> 5759f6c1dac67f7b2aa7470437d2227c0b44aef6

export default function AddEventModal({
  visible,
  onClose,
  onSave,
  eventToEdit = null,
}: AddEventModalProps) {
  const { theme } = useTheme();

  type Step = 'tipo' | 'lanzamiento' | 'jugador' | 'contexto';
  const [step, setStep]         = useState<Step>('tipo');

  const [minute,         setMinute]         = useState('');
  const [second,         setSecond]         = useState('');
  const [tipoEvento,     setTipoEvento]     = useState<TipoEvento | ''>('');
  const [tipoLanz,       setTipoLanz]       = useState<TipoLanzamiento | ''>('');
  const [resultado,      setResultado]      = useState<ResultadoLanzamiento | ''>('');
  const [selectedId,     setSelectedId]     = useState('');
  const [idZona,         setIdZona]         = useState<number | null>(null);
  const [idSituacion,    setIdSituacion]    = useState<number | null>(null);
<<<<<<< HEAD
  const [marcadorPropio, setMarcadorPropio] = useState('');
  const [marcadorRival,  setMarcadorRival]  = useState('');
  const [descripcion,    setDescripcion]    = useState('');

  const [players,        setPlayers]        = useState<Player[]>(mockPlayers);
  const [loadingPlayers, setLoadingPlayers] = useState(false);

  // ── Reset al abrir ─────────────────────────────────────────────────────────
=======
  const [descripcion,    setDescripcion]    = useState('');
  const [isSaving,       setIsSaving]       = useState(false);

  const [players,        setPlayers]        = useState<Player[]>(mockPlayers);
  const [customPlayer,   setCustomPlayer]   = useState<Player | null>(null);
  const [loadingPlayers, setLoadingPlayers] = useState(false);

  // Reset al abrir 
>>>>>>> 5759f6c1dac67f7b2aa7470437d2227c0b44aef6
  useEffect(() => {
    if (!visible) return;
    setStep('tipo');

    let mounted = true;
    (async () => {
      setLoadingPlayers(true);
      try {
<<<<<<< HEAD
        const remote = await db.getPlayers();
        if (!mounted) return;
        if (remote?.length > 0) {
          setPlayers(
            remote.map((p: any) => ({
              id:        (p.id ?? p.id_jugador)?.toString(),
              nombre:    p.nombre ?? p.nombre_jugador,
              dorsal:    p.dorsal,
              esPortero: !!p.esPortero || p.id_posicion === 1 || p.categoria === 'Portero',
            }))
          );
        } else {
          setPlayers(mockPlayers);
        }
=======
        const remotePlayers = await db.getPlayers();
        if (!mounted) return;
        const mappedPlayers = remotePlayers?.length > 0
          ? remotePlayers.map((p: any) => ({
              id:        (p.id ?? p.id_jugador)?.toString(),
              nombre:    p.nombre ?? p.nombre_jugador,
              dorsal:    p.dorsal,
              esPortero: !!p.esPortero || Number(p.idPosicion) === 1 || String(p.categoria).toLowerCase() === 'portero',
            }))
          : mockPlayers;

        setPlayers(mappedPlayers);
>>>>>>> 5759f6c1dac67f7b2aa7470437d2227c0b44aef6
      } catch {
        if (mounted) setPlayers(mockPlayers);
      } finally {
        if (mounted) setLoadingPlayers(false);
      }
    })();

    if (!eventToEdit) {
      setMinute(''); setSecond(''); setTipoEvento(''); setTipoLanz('');
      setResultado(''); setSelectedId(''); setIdZona(null); setIdSituacion(null);
<<<<<<< HEAD
      setMarcadorPropio(''); setMarcadorRival(''); setDescripcion('');
    }
    return () => { mounted = false; };
  }, [visible]);

  // ── Rellenar si editamos ───────────────────────────────────────────────────
  useEffect(() => {
    if (!visible || !eventToEdit) return;
    setMinute(eventToEdit.minute.toString());
    setSecond(eventToEdit.second?.toString() ?? '');
    setTipoEvento(eventToEdit.type);
    setTipoLanz((eventToEdit.tipoLanzamiento as TipoLanzamiento) ?? '');
    setResultado((eventToEdit.resultadoLanzamiento as ResultadoLanzamiento) ?? '');
    setIdZona(eventToEdit.idZona ?? null);
    setIdSituacion(eventToEdit.idSituacion ?? null);
    setMarcadorPropio(eventToEdit.marcadorPropio?.toString() ?? '');
    setMarcadorRival(eventToEdit.marcadorRival?.toString() ?? '');
    setDescripcion(eventToEdit.descripcion ?? '');
    setSelectedId(eventToEdit.playerId?.toString() ?? '');
    setStep('contexto');
  }, [visible, eventToEdit]);

  // ── Navegación ─────────────────────────────────────────────────────────────
=======
      setDescripcion('');
      setCustomPlayer(null);
    }
    return () => { mounted = false; };
  }, [visible]);

  // Rellenar si editamos 
  useEffect(() => {
    if (!visible || !eventToEdit) return;
    setMinute(eventToEdit.minute.toString());
    setSecond(eventToEdit.second?.toString() ?? '');
    setTipoEvento(eventToEdit.type);
    setTipoLanz((eventToEdit.tipoLanzamiento as TipoLanzamiento) ?? '');
    setResultado((eventToEdit.resultadoLanzamiento as ResultadoLanzamiento) ?? '');
    setIdZona(eventToEdit.idZona ?? null);
    setIdSituacion(eventToEdit.idSituacion ?? null);

    setDescripcion(eventToEdit.descripcion ?? '');
    const existingPlayerId = eventToEdit.playerId?.toString();
    if (existingPlayerId) {
      setSelectedId(existingPlayerId);
      setCustomPlayer(null);
    } else if (eventToEdit.playerName) {
      const syntheticId = `ia-${eventToEdit.id}`;
      setSelectedId(syntheticId);
      setCustomPlayer({
        id: syntheticId,
        nombre: eventToEdit.playerName,
        dorsal: eventToEdit.playerNumber ?? 0,
        esPortero: eventToEdit.type === 'lanzamiento_recibido',
      });
    } else {
      setSelectedId('');
      setCustomPlayer(null);
    }

    setStep('contexto');
  }, [visible, eventToEdit]);

  //  Navegación 
>>>>>>> 5759f6c1dac67f7b2aa7470437d2227c0b44aef6
  const pickTipo = (tipo: TipoEvento) => {
    setTipoEvento(tipo);
    setSelectedId(''); // reset jugador al cambiar tipo
    setStep(needsLanzamiento(tipo) ? 'lanzamiento' : 'jugador');
<<<<<<< HEAD
  };

  // ── Guardar ────────────────────────────────────────────────────────────────
  const handleSave = () => {
    if (!minute || !tipoEvento || !selectedId) return;
    const player = players.find((p) => p.id === selectedId);
    if (!player) return;

    onSave({
      id:                    eventToEdit?.id ?? Date.now().toString(),
      minute:                Number(minute),
      second:                second ? Number(second) : undefined,
      type:                  tipoEvento as TipoEvento,
      tipoLanzamiento:       tipoLanz    || undefined,
      resultadoLanzamiento:  resultado   || undefined,
      playerId:              Number(player.id),
      playerName:            player.nombre,
      playerNumber:          player.dorsal ?? 0,
      idSituacion:           idSituacion  ?? undefined,
      idZona:                idZona       ?? undefined,
      marcadorPropio:        marcadorPropio ? Number(marcadorPropio) : undefined,
      marcadorRival:         marcadorRival  ? Number(marcadorRival)  : undefined,
      descripcion:           descripcion    || undefined,
    });
    onClose();
  };

  // ── Steps ──────────────────────────────────────────────────────────────────
=======
  };

  //  Guardar 
  const handleSave = async () => {
    if (isSaving || !minute || !tipoEvento) return;
    const player = players.find((p) => p.id === selectedId) ?? (customPlayer && customPlayer.id === selectedId ? customPlayer : undefined);
    if (!player && !eventToEdit) return;

    const finalPlayer = player ?? {
      id: selectedId || eventToEdit?.playerId?.toString() || Date.now().toString(),
      nombre: eventToEdit?.playerName ?? 'Evento IA',
      dorsal: eventToEdit?.playerNumber ?? 0,
      esPortero: eventToEdit?.type === 'lanzamiento_recibido',
    };

    setIsSaving(true);
    try {
      const numericPlayerId = Number(finalPlayer.id);
    const result = await onSave({
        id:                    eventToEdit?.id ?? Date.now().toString(),
        minute:                Number(minute),
        second:                second ? Number(second) : undefined,
        type:                  tipoEvento as TipoEvento,
        tipoLanzamiento:       tipoLanz    || undefined,
        resultadoLanzamiento:  resultado   || undefined,
        playerId:              Number.isInteger(numericPlayerId) ? numericPlayerId : undefined,
        playerName:            finalPlayer.nombre,
        playerNumber:          finalPlayer.dorsal ?? 0,
        idSituacion:           idSituacion  ?? undefined,
        idZona:                idZona       ?? undefined,

        descripcion:           descripcion    || undefined,
      });
      if (result) {
        onClose();
      }
    } finally {
      setIsSaving(false);
    }
  };

>>>>>>> 5759f6c1dac67f7b2aa7470437d2227c0b44aef6

  const renderStepTipo = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      {/* Tiempo */}
      <View style={styles.timeRow}>
        <View style={styles.timeField}>
          <Text style={[styles.label, { color: theme.textSecondary }]}>Minuto *</Text>
          <TextInput
            style={[styles.input, { borderColor: theme.border, color: theme.text }]}
            keyboardType="number-pad" placeholder="00"
            placeholderTextColor={theme.textSecondary}
            value={minute} onChangeText={setMinute}
          />
        </View>
        <View style={styles.timeField}>
          <Text style={[styles.label, { color: theme.textSecondary }]}>Segundo</Text>
          <TextInput
            style={[styles.input, { borderColor: theme.border, color: theme.text }]}
            keyboardType="number-pad" placeholder="00"
            placeholderTextColor={theme.textSecondary}
            value={second} onChangeText={setSecond}
          />
        </View>
      </View>

      <Text style={[styles.label, { color: theme.textSecondary, marginTop: 12 }]}>Tipo de evento *</Text>
      {EVENT_CATEGORIES.map((cat) => (
        <View key={cat.label} style={styles.catBlock}>
          <Text style={[styles.catLabel, { color: theme.textSecondary }]}>{cat.icon} {cat.label}</Text>
          <View style={styles.chipRow}>
            {cat.events.map((ev) => {
              const sel = tipoEvento === ev.id;
              return (
                <TouchableOpacity
                  key={ev.id}
                  style={[styles.chip, { borderColor: ev.color }, sel && { backgroundColor: ev.color }]}
                  onPress={() => pickTipo(ev.id)}
                >
                  <Text style={[styles.chipText, { color: sel ? '#fff' : ev.color }]}>{ev.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      ))}
    </ScrollView>
  );

  const renderStepLanzamiento = () => {
    const esRecibido = tipoEvento === 'lanzamiento_recibido';
    const accentColor = esRecibido ? '#6610f2' : theme.primary;

    return (
      <ScrollView showsVerticalScrollIndicator={false}>
        <TouchableOpacity style={styles.backBtn} onPress={() => setStep('tipo')}>
          <Text style={{ color: theme.primary }}>← Volver</Text>
        </TouchableOpacity>

        <Text style={[styles.stepTitle, { color: theme.text }]}>
          {esRecibido ? '🧤 Lanzamiento recibido' : '🤾 Lanzamiento de campo'}
        </Text>

        <Text style={[styles.label, { color: theme.textSecondary }]}>Zona / tipo *</Text>
        <View style={styles.chipRow}>
          {TIPO_LANZAMIENTO_OPTIONS.map((op) => {
            const sel = tipoLanz === op.id;
            return (
              <TouchableOpacity
                key={op.id}
                style={[styles.chip, { borderColor: accentColor }, sel && { backgroundColor: accentColor }]}
                onPress={() => setTipoLanz(op.id)}
              >
                <Text style={[styles.chipText, { color: sel ? '#fff' : accentColor }]}>{op.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={[styles.label, { color: theme.textSecondary, marginTop: 14 }]}>Resultado *</Text>
        <View style={styles.chipRow}>
          {RESULTADO_OPTIONS.map((op) => {
            const sel = resultado === op.id;
            return (
              <TouchableOpacity
                key={op.id}
                style={[styles.chip, { borderColor: op.color }, sel && { backgroundColor: op.color }]}
                onPress={() => setResultado(op.id)}
              >
                <Text style={[styles.chipText, { color: sel ? '#fff' : op.color }]}>{op.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

<<<<<<< HEAD
        {/* Cuadrícula portería solo para lanzamiento recibido */}
=======
        {/* cuadricula porteria solo para lanzamiento recibido */}
>>>>>>> 5759f6c1dac67f7b2aa7470437d2227c0b44aef6
        {esRecibido && (
          <>
            <Text style={[styles.label, { color: theme.textSecondary, marginTop: 14 }]}>
              Zona de portería <Text style={{ fontWeight: '400' }}>(opcional)</Text>
            </Text>
            <View style={[styles.goalGrid, { borderColor: accentColor }]}>
              {[[1,2,3],[4,5,6],[7,8,9]].map((row, ri) => (
                <View key={ri} style={styles.goalRow}>
                  {row.map((z) => {
                    const sel = idZona === z;
                    return (
                      <TouchableOpacity
                        key={z}
                        style={[
                          styles.goalCell,
                          { borderColor: theme.border },
                          sel && { backgroundColor: accentColor },
                        ]}
                        onPress={() => setIdZona(sel ? null : z)}
                      >
                        <Text style={[styles.goalArrow, { color: sel ? '#fff' : accentColor }]}>
                          {ZONA_LABELS[z]}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              ))}
            </View>
            {idZona && (
              <Text style={[styles.zonaHint, { color: theme.textSecondary }]}>
<<<<<<< HEAD
                📍 {ZONA_NAMES[idZona]}
=======
                 {ZONA_NAMES[idZona]}
>>>>>>> 5759f6c1dac67f7b2aa7470437d2227c0b44aef6
              </Text>
            )}
          </>
        )}

        <TouchableOpacity
<<<<<<< HEAD
          style={[styles.nextBtn, { backgroundColor: accentColor, opacity: tipoLanz && resultado ? 1 : 0.4 }]}
          onPress={() => setStep('jugador')}
          disabled={!tipoLanz || !resultado}
=======
          style={[styles.nextBtn, { backgroundColor: accentColor, opacity: tipoLanz && resultado && minute ? 1 : 0.4 }]}
          onPress={() => {
            if (!minute) {
              Alert.alert('Falta el minuto', 'Debes indicar el minuto del evento antes de continuar.');
              return;
            }
            setStep('jugador');
          }}
          disabled={!tipoLanz || !resultado || !minute}
>>>>>>> 5759f6c1dac67f7b2aa7470437d2227c0b44aef6
        >
          <Text style={styles.nextBtnText}>Siguiente →</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  };

  const renderStepJugador = () => {
<<<<<<< HEAD
    const esPortero = tipoEvento === 'lanzamiento_recibido';
    const accentColor = esPortero ? '#6610f2' : theme.primary;
    const lista = esPortero
      ? players.filter((p) => p.esPortero)
      : players.filter((p) => !p.esPortero);
=======
    const accentColor = theme.primary;
    // Mostrar porteros solo para lanzamiento_recibido, jugadores de campo para el resto
    const esPortero = tipoEvento === 'lanzamiento_recibido';
    const baseList = esPortero
      ? players.filter((p: any) => p.esPortero)
      : players.filter((p: any) => !p.esPortero);
    const lista = customPlayer ? [customPlayer, ...baseList] : baseList;
>>>>>>> 5759f6c1dac67f7b2aa7470437d2227c0b44aef6

    return (
      <View style={{ flex: 1 }}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => setStep(needsLanzamiento(tipoEvento) ? 'lanzamiento' : 'tipo')}
        >
          <Text style={{ color: theme.primary }}>← Volver</Text>
        </TouchableOpacity>

<<<<<<< HEAD
        <Text style={[styles.stepTitle, { color: theme.text }]}>
          {esPortero ? '🧤 Selecciona portero *' : '👤 Selecciona jugador *'}
        </Text>
        {esPortero && (
          <Text style={[styles.noteText, { color: theme.textSecondary }]}>
            Solo porteros de Zaragoza
          </Text>
        )}
=======

        <Text style={[styles.stepTitle, { color: theme.text }]}>Selecciona jugador o portero *</Text>
>>>>>>> 5759f6c1dac67f7b2aa7470437d2227c0b44aef6

        {loadingPlayers ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={accentColor} />
          </View>
        ) : (
          <ScrollView style={{ maxHeight: 260 }} showsVerticalScrollIndicator={false}>
            {lista.map((player) => {
              const sel = selectedId === player.id;
              return (
                <TouchableOpacity
                  key={player.id}
                  style={[
                    styles.playerItem,
                    { borderColor: sel ? accentColor : theme.border },
                    sel && { backgroundColor: accentColor },
                  ]}
                  onPress={() => setSelectedId(player.id)}
                >
                  <Text style={[styles.playerDorsal, { color: sel ? '#fff' : theme.textSecondary }]}>
                    {String(player.dorsal).padStart(2, ' ')}
                  </Text>
                  <Text style={[styles.playerName, { color: sel ? '#fff' : theme.text }]}>
                    {player.nombre}
                  </Text>
                  {esPortero && <Text style={{ fontSize: 16 }}>🧤</Text>}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}

        <TouchableOpacity
          style={[styles.nextBtn, { backgroundColor: accentColor, opacity: selectedId ? 1 : 0.4, marginTop: 12 }]}
          onPress={() => setStep('contexto')}
          disabled={!selectedId}
        >
          <Text style={styles.nextBtnText}>Siguiente →</Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderStepContexto = () => {
    const { color, label } = getEventMeta(tipoEvento);
    const player = players.find((p) => p.id === selectedId);

    return (
      <ScrollView showsVerticalScrollIndicator={false}>
        <TouchableOpacity style={styles.backBtn} onPress={() => setStep('jugador')}>
          <Text style={{ color: theme.primary }}>← Volver</Text>
        </TouchableOpacity>

        {/* Badge resumen */}
        <View style={[styles.summaryBadge, { backgroundColor: color + '20', borderColor: color }]}>
          <Text style={[styles.summaryTitle, { color }]}>
            {label}
            {tipoLanz ? ` · ${TIPO_LANZAMIENTO_OPTIONS.find(o => o.id === tipoLanz)?.label}` : ''}
            {resultado ? ` → ${resultado.toUpperCase()}` : ''}
          </Text>
          <Text style={[styles.summarySub, { color: theme.textSecondary }]}>
            {player ? `${player.dorsal} · ${player.nombre}` : ''}
            {' · min '}{minute}{second ? `:${second}` : ''}
            {idZona ? ` · zona ${idZona}` : ''}
          </Text>
        </View>

        {/* Situación de juego */}
        <Text style={[styles.label, { color: theme.textSecondary }]}>Situación de juego</Text>
        <View style={styles.chipRow}>
          {SITUACION_OPTIONS.map((s) => {
            const sel = idSituacion === s.id;
            return (
              <TouchableOpacity
                key={s.id}
                style={[
                  styles.chipSmall,
                  { borderColor: theme.border },
                  sel && { backgroundColor: theme.primary, borderColor: theme.primary },
                ]}
                onPress={() => setIdSituacion(sel ? null : s.id)}
              >
                <Text style={[styles.chipTextSmall, { color: sel ? '#fff' : theme.text }]}>{s.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

<<<<<<< HEAD
        {/* Marcador */}
        <Text style={[styles.label, { color: theme.textSecondary, marginTop: 12 }]}>
          Marcador en ese momento
        </Text>
        <View style={styles.scoreRow}>
          <View style={styles.scoreField}>
            <Text style={[styles.scoreLabel, { color: theme.textSecondary }]}>Propio</Text>
            <TextInput
              style={[styles.scoreInput, { borderColor: theme.border, color: theme.text }]}
              keyboardType="number-pad" placeholder="0"
              placeholderTextColor={theme.textSecondary}
              value={marcadorPropio} onChangeText={setMarcadorPropio}
            />
          </View>
          <Text style={[styles.scoreSep, { color: theme.textSecondary }]}>–</Text>
          <View style={styles.scoreField}>
            <Text style={[styles.scoreLabel, { color: theme.textSecondary }]}>Rival</Text>
            <TextInput
              style={[styles.scoreInput, { borderColor: theme.border, color: theme.text }]}
              keyboardType="number-pad" placeholder="0"
              placeholderTextColor={theme.textSecondary}
              value={marcadorRival} onChangeText={setMarcadorRival}
            />
          </View>
        </View>

=======
>>>>>>> 5759f6c1dac67f7b2aa7470437d2227c0b44aef6
        {/* Descripción */}
        <Text style={[styles.label, { color: theme.textSecondary, marginTop: 12 }]}>Descripción (opcional)</Text>
        <TextInput
          style={[styles.inputMultiline, { borderColor: theme.border, color: theme.text }]}
          placeholder="Ej: Contraataque tras recuperación de Wagner..."
          placeholderTextColor={theme.textSecondary}
          value={descripcion} onChangeText={setDescripcion}
          multiline numberOfLines={3}
        />

        {/* Botones */}
        <View style={styles.footerButtons}>
          <TouchableOpacity
<<<<<<< HEAD
            style={[styles.saveButton, { opacity: minute && tipoEvento && selectedId ? 1 : 0.5 }]}
            onPress={handleSave}
            disabled={!minute || !tipoEvento || !selectedId}
          >
            <Text style={styles.saveText}>{eventToEdit ? 'Actualizar' : 'Guardar'}</Text>
=======
            style={[styles.saveButton, { opacity: minute && tipoEvento && selectedId && !isSaving ? 1 : 0.5 }]}
            onPress={handleSave}
            disabled={!minute || !tipoEvento || !selectedId || isSaving}
          >
            <Text style={styles.saveText}>{isSaving ? 'Guardando...' : eventToEdit ? 'Actualizar' : 'Guardar'}</Text>
>>>>>>> 5759f6c1dac67f7b2aa7470437d2227c0b44aef6
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.cancelButton, { backgroundColor: theme.background, borderColor: theme.border }]}
            onPress={onClose}
          >
            <Text style={[styles.cancelText, { color: theme.text }]}>Cancelar</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  };

<<<<<<< HEAD
  // ── Stepper ────────────────────────────────────────────────────────────────
=======
  // Determinar pasos visibles según tipo de evento
>>>>>>> 5759f6c1dac67f7b2aa7470437d2227c0b44aef6
  const visibleSteps: Step[] = needsLanzamiento(tipoEvento)
    ? ['tipo', 'lanzamiento', 'jugador', 'contexto']
    : ['tipo', 'jugador', 'contexto'];
  const stepLabels: Record<Step, string> = {
    tipo: 'Evento', lanzamiento: 'Lanzamiento', jugador: 'Jugador', contexto: 'Contexto',
  };
  const currentIdx = visibleSteps.indexOf(step);

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={[styles.modalContent, { backgroundColor: theme.card }]}>

          <Text style={[styles.title, { color: theme.text }]}>
            {eventToEdit ? 'Editar evento' : 'Añadir evento'}
          </Text>

          {/* Stepper */}
          <View style={styles.stepper}>
            {visibleSteps.map((s, i) => (
              <React.Fragment key={s}>
                <View style={[
                  styles.stepDot,
                  { backgroundColor: i <= currentIdx ? theme.primary : theme.border },
                ]}>
                  <Text style={[styles.stepDotText, { color: i <= currentIdx ? '#fff' : theme.textSecondary }]}>
                    {i + 1}
                  </Text>
                </View>
                {i < visibleSteps.length - 1 && (
                  <View style={[styles.stepLine, { backgroundColor: i < currentIdx ? theme.primary : theme.border }]} />
                )}
              </React.Fragment>
            ))}
          </View>
          <Text style={[styles.stepName, { color: theme.textSecondary }]}>
            {stepLabels[step]}
          </Text>

<<<<<<< HEAD
          {/* Contenido */}
=======
>>>>>>> 5759f6c1dac67f7b2aa7470437d2227c0b44aef6
          <View style={{ flex: 1 }}>
            {step === 'tipo'        && renderStepTipo()}
            {step === 'lanzamiento' && renderStepLanzamiento()}
            {step === 'jugador'     && renderStepJugador()}
            {step === 'contexto'    && renderStepContexto()}
          </View>
        </View>
      </View>
    </Modal>
  );
}

<<<<<<< HEAD
// ─── Estilos ──────────────────────────────────────────────────────────────────
=======
// estilos 
>>>>>>> 5759f6c1dac67f7b2aa7470437d2227c0b44aef6

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '92%',
    minHeight: '60%',
  },
  title: { fontSize: 18, fontWeight: 'bold', marginBottom: 12, textAlign: 'center' },

  // Stepper
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  stepDot:  { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  stepDotText: { fontSize: 12, fontWeight: 'bold' },
  stepLine: { flex: 1, height: 2, marginHorizontal: 4, maxWidth: 50 },
  stepName: { textAlign: 'center', fontSize: 11, marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1 },

  // Tiempo
  timeRow:   { flexDirection: 'row', gap: 12, marginBottom: 4 },
  timeField: { flex: 1 },
  label:     { fontWeight: '600', marginBottom: 6, fontSize: 13 },
  input:     { borderWidth: 1, borderRadius: 8, padding: 10, fontSize: 16, textAlign: 'center' },

  // Categorías / chips
  catBlock:      { marginBottom: 12 },
  catLabel:      { fontSize: 12, fontWeight: '600', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
  chipRow:       { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip:          { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, borderWidth: 1.5 },
  chipText:      { fontSize: 13, fontWeight: '600' },
  chipSmall:     { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 16, borderWidth: 1, marginBottom: 4 },
  chipTextSmall: { fontSize: 12, fontWeight: '500' },

  // Portería 3x3
  goalGrid:   { borderWidth: 2, borderRadius: 8, overflow: 'hidden', marginBottom: 6 },
  goalRow:    { flexDirection: 'row' },
  goalCell:   { flex: 1, height: 52, borderWidth: 0.5, alignItems: 'center', justifyContent: 'center' },
  goalArrow:  { fontSize: 22, fontWeight: 'bold' },
  zonaHint:   { fontSize: 12, marginBottom: 4, textAlign: 'center' },

  // Jugador
  loadingContainer: { height: 120, justifyContent: 'center', alignItems: 'center' },
  playerItem:   { flexDirection: 'row', alignItems: 'center', padding: 10, borderRadius: 8, borderWidth: 1, marginBottom: 6, gap: 12 },
  playerDorsal: { fontWeight: 'bold', fontSize: 16, width: 32, textAlign: 'center' },
  playerName:   { fontSize: 14, flex: 1 },
  noteText:     { fontSize: 12, fontStyle: 'italic', marginBottom: 10 },

  // Navegación
  backBtn:     { marginBottom: 12 },
  stepTitle:   { fontSize: 16, fontWeight: 'bold', marginBottom: 12 },
  nextBtn:     { padding: 13, borderRadius: 8, alignItems: 'center', marginTop: 16 },
  nextBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },

  // Contexto - resumen
  summaryBadge: { borderRadius: 10, borderWidth: 1, padding: 12, marginBottom: 14 },
  summaryTitle: { fontWeight: 'bold', fontSize: 14, marginBottom: 2 },
  summarySub:   { fontSize: 12 },

  // Marcador
  scoreRow:   { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  scoreField: { flex: 1, alignItems: 'center' },
  scoreLabel: { fontSize: 11, marginBottom: 4 },
  scoreInput: { borderWidth: 1, borderRadius: 8, padding: 8, width: '100%', textAlign: 'center', fontSize: 18, fontWeight: 'bold' },
  scoreSep:   { fontSize: 22, fontWeight: '300', marginTop: 16 },
  inputMultiline: { borderWidth: 1, borderRadius: 8, padding: 10, minHeight: 70, textAlignVertical: 'top' },

  // Footer
  footerButtons: { flexDirection: 'row', marginTop: 16, gap: 10 },
  saveButton:    { flex: 1, backgroundColor: '#28a745', padding: 13, borderRadius: 8, alignItems: 'center' },
  saveText:      { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  cancelButton:  { flex: 1, padding: 13, borderRadius: 8, alignItems: 'center', borderWidth: 1 },
  cancelText:    { fontWeight: 'bold', fontSize: 15 },
});
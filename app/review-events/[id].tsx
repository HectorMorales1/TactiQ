import { FontAwesome } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import AddEventModal, { TimelineEvent } from '../../src/components/AddEventModal';
import TimelineItem from '../../src/components/TimelineItem';
import { useTheme } from '../../src/context/ThemeContext';
import db from '../../src/services/database';

export default function ReviewEventsScreen() {
    const { theme } = useTheme();
    const { id, eventosIA } = useLocalSearchParams();
    const router = useRouter();

    const [stagedEvents, setStagedEvents] = useState<TimelineEvent[]>([]);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [eventToEdit, setEventToEdit] = useState<TimelineEvent | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (!eventosIA || typeof eventosIA !== 'string') return;

        try {
            const parsed: any[] = JSON.parse(eventosIA);

            const mapped: TimelineEvent[] = parsed.map((item, index) => {
                const data = item.analisis ?? {};
                const [minutos, segundos] = (item.timestamp ?? '00:00')
                    .split(':')
                    .map(Number);
                let mappedType: TimelineEvent['type'] = 'evento' as any;
                if (data.resultado === 'gol') mappedType = 'gol';

                return {
                    id: `ia-${index}`,
                    minute: minutos,
                    second: segundos,
                    type: mappedType,
                    playerName: data.dorsal
                        ? `Dorsal ${data.dorsal}`
                        : data.portero_nombre ?? 'Desconocido',
                    playerNumber: data.dorsal ?? 0,
                    // Campos extra para el backend .NET
                    tipoLanzamiento: data.situacion ?? null,
                    resultadoLanzamiento: data.resultado ?? null,
                    idZona: data.zona ?? null,
                    descripcion: `IA: ${data.accion_zaragoza ?? '?'} | Sit: ${data.situacion ?? '?'} | Zona: ${data.zona ?? '?'}`,
                } as TimelineEvent;
            });

            setStagedEvents(mapped);
        } catch (error) {
            console.error('[ReviewEvents] Error parseando eventos IA:', error);
            Alert.alert('Error', 'Los datos de la IA no tienen el formato esperado.');
        }
    }, [eventosIA]);

    const handleEdit = (event: TimelineEvent) => {
        setEventToEdit(event);
        setIsModalVisible(true);
    };

    const handleSaveEdit = (edited: TimelineEvent) => {
        setStagedEvents(prev =>
            prev.map(evt => (evt.id === edited.id ? edited : evt))
        );
        setIsModalVisible(false);
        setEventToEdit(null);
    };

    const handleDelete = (event: TimelineEvent) => {
        Alert.alert(
            'Descartar evento',
            '¿Estás seguro de que quieres descartar esta jugada detectada por la IA?',
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Descartar',
                    style: 'destructive',
                    onPress: () =>
                        setStagedEvents(prev => prev.filter(evt => evt.id !== event.id)),
                },
            ]
        );
    };

    const handleConfirmAll = async () => {
        if (!id || stagedEvents.length === 0) return;
        setIsSaving(true);
        try {
            for (const evt of stagedEvents) {
                const payload = {
                    minute: evt.minute,
                    type: evt.type,
                    playerId: evt.playerId ?? null,
                    playerName: evt.playerName,
                    playerNumber: evt.playerNumber ?? 0,
                    second: evt.second ?? 0,
                    tipoLanzamiento: evt.tipoLanzamiento ?? null,
                    resultadoLanzamiento: evt.resultadoLanzamiento ?? null,
                    idSituacion: evt.idSituacion ?? null,
                    idZona: evt.idZona ?? null,
                    idEquipo: 1,  
                    marcadorPropio: 0,
                    marcadorRival: 0,
                    descripcion: evt.descripcion ?? null,
                };

                await db.addEvent(id as string, payload);
            }

            Alert.alert('¡Guardado!', 'Todos los eventos han sido guardados en la base de datos.');
            router.replace(`/match/${id}`);
        } catch (error) {
            console.error('[ReviewEvents] Error al guardar eventos:', error);
            Alert.alert('Error', 'Hubo un problema al guardar los eventos. Inténtalo de nuevo.');
        } finally {
            setIsSaving(false);
        }
    };

    const handleCancelAll = () => {
        Alert.alert(
            'Descartar todo',
            'Si cancelas perderás todos los eventos detectados por la IA para este vídeo.',
            [
                { text: 'Volver', style: 'cancel' },
                { text: 'Descartar todo', style: 'destructive', onPress: () => router.back() },
            ]
        );
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>

            {/* Cabecera informativa */}
            <View style={[styles.header, { borderBottomColor: theme.border }]}>
                <Text style={[styles.title, { color: theme.text }]}>Revisión de IA</Text>
                <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
                    {stagedEvents.length > 0
                        ? `Se han detectado ${stagedEvents.length} evento${stagedEvents.length > 1 ? 's' : ''}. Revisa, edita o elimina antes de confirmar.`
                        : 'La IA no detectó ningún evento en el vídeo.'}
                </Text>
            </View>

            {/* Lista provisional de eventos */}
            <View style={styles.listContainer}>
                <FlatList
                    data={stagedEvents}
                    keyExtractor={item => item.id}
                    renderItem={({ item }) => (
                        <TimelineItem
                            event={item}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                        />
                    )}
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <FontAwesome name="search" size={40} color={theme.textSecondary} style={{ opacity: 0.3 }} />
                            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                                No hay eventos para revisar
                            </Text>
                        </View>
                    }
                />
            </View>

            {/* Botonera de guardado final */}
            <View style={[styles.footer, { backgroundColor: theme.card, borderTopColor: theme.border }]}>
                <TouchableOpacity
                    style={[styles.button, styles.cancelButton]}
                    onPress={handleCancelAll}
                    disabled={isSaving}
                >
                    <Text style={styles.cancelButtonText}>Descartar todo</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[
                        styles.button,
                        { backgroundColor: stagedEvents.length === 0 ? theme.border : theme.primary },
                    ]}
                    onPress={handleConfirmAll}
                    disabled={isSaving || stagedEvents.length === 0}
                >
                    {isSaving ? (
                        <ActivityIndicator color="#FFF" />
                    ) : (
                        <>
                            <FontAwesome name="check" size={18} color="#FFF" style={{ marginRight: 8 }} />
                            <Text style={styles.saveButtonText}>
                                Confirmar ({stagedEvents.length})
                            </Text>
                        </>
                    )}
                </TouchableOpacity>
            </View>

            {/* Modal de edición de un evento */}
            <AddEventModal
                visible={isModalVisible}
                onClose={() => {
                    setIsModalVisible(false);
                    setEventToEdit(null);
                }}
                onSave={handleSaveEdit}
                eventToEdit={eventToEdit}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
        padding: 20,
        borderBottomWidth: 1,
        alignItems: 'center',
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 6,
    },
    subtitle: {
        fontSize: 14,
        textAlign: 'center',
        lineHeight: 20,
    },
    listContainer: { flex: 1, paddingTop: 10 },
    emptyContainer: {
        alignItems: 'center',
        marginTop: 60,
        gap: 16,
    },
    emptyText: {
        fontSize: 16,
        fontWeight: '500',
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: 15,
        borderTopWidth: 1,
        gap: 10,
    },
    button: {
        flex: 1,
        flexDirection: 'row',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cancelButton: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: '#dc3545',
    },
    cancelButtonText: {
        color: '#dc3545',
        fontWeight: 'bold',
        fontSize: 15,
    },
    saveButtonText: {
        color: '#FFF',
        fontWeight: 'bold',
        fontSize: 15,
    },
});
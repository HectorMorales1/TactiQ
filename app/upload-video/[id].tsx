import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useTheme } from '../../src/context/ThemeContext';


const API_URL = 'https://tactiq-tfg-api.onrender.com';

export default function UploadVideoScreen() {
    const { theme } = useTheme();
    const { id } = useLocalSearchParams();
    const router = useRouter();

    const [loading, setLoading] = useState(false);
    const [progreso, setProgreso] = useState('');

    const selectAndUploadVideo = async () => {
        try {
            //  selecciona el vídeo de galeria
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['videos'],
                allowsEditing: false,   
                quality: 1,
            });

            if (result.canceled || !result.assets || result.assets.length === 0) {
                return;
            }

            const videoAsset = result.assets[0];
            console.log('[UploadVideo] Vídeo seleccionado:', videoAsset.uri);

            await uploadVideoToAPI(videoAsset.uri, videoAsset.fileName ?? 'partido.mp4');

        } catch (err) {
            console.error('[UploadVideo] Error al seleccionar vídeo:', err);
            Alert.alert('Error', 'No se pudo seleccionar el vídeo. Inténtalo de nuevo.');
        }
    };

    const uploadVideoToAPI = async (uri: string, fileName: string) => {
        setLoading(true);
        setProgreso('Preparando vídeo para enviar...');

        try {
            const formData = new FormData();
            if (Platform.OS === 'web') {
                const res = await fetch(uri);
                const blob = await res.blob();
                formData.append('video', blob, fileName);
            } else {
                formData.append('video', {
                    uri,
                    name: fileName,
                    type: 'video/mp4',
                } as any);
            }

            setProgreso('Enviando vídeo al servidor para análisis...');
            const analyzeUrl = 'http://32.195.144.112:5000/iniciar-analisis';
            console.log('[UploadVideo] Enviando a:', analyzeUrl);

            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 15 * 60 * 1000); 

            const response = await fetch(analyzeUrl, {
                method: 'POST',
                body: formData,
                signal: controller.signal,
            });

            clearTimeout(timeoutId);

            const resultData = await response.json();
            console.log('[UploadVideo] Respuesta del API:', resultData);

            if (response.ok && resultData.eventos) {
                setProgreso('Análisis completado. Cargando revisión...');

                router.push({
                    pathname: '/review-events/[id]',
                    params: {
                        id: id as string,
                        eventosIA: encodeURIComponent(JSON.stringify(resultData.eventos)),
                    },
                });
            } else {
                Alert.alert(
                    'Error del servidor',
                    resultData.message || 'El servidor no pudo procesar el vídeo.'
                );
            }
        } catch (error: any) {
            console.error('[UploadVideo] Error al subir vídeo:', error);

            if (error.name === 'AbortError') {
                Alert.alert(
                    'Tiempo agotado',
                    'El análisis tardó demasiado. Prueba con un vídeo más corto o verifica tu conexión.'
                );
            } else {
                Alert.alert(
                    'Error de conexión',
                    'No se pudo conectar con el API. Verifica que el servidor esté activo y accesible.'
                );
            }
        } finally {
            setLoading(false);
            setProgreso('');
        }
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>

            {/* Texto informativo */}
            <View style={styles.textContainer}>
                <Text style={[styles.title, { color: theme.text }]}>
                    Subir vídeo del partido
                </Text>
                <Text style={[styles.description, { color: theme.textSecondary }]}>
                    Selecciona el vídeo del partido y la IA lo analizará automáticamente
                    para detectar goles, paradas y otros eventos.{'\n\n'}
                    Una vez procesado, podrás revisar los eventos antes de guardarlos.
                </Text>
            </View>

            {/* Botón o indicador de carga */}
            <View style={styles.actionContainer}>
                {loading ? (
                    <View style={styles.loadingBox}>
                        <ActivityIndicator size="large" color={theme.primary} />
                        <Text style={[styles.progresoText, { color: theme.textSecondary }]}>
                            {progreso}
                        </Text>
                        <Text style={[styles.advertencia, { color: theme.textSecondary }]}>
                            No cierres la aplicación mientras el vídeo se procesa.
                        </Text>
                    </View>
                ) : (
                    <TouchableOpacity
                        style={[styles.uploadButton, { backgroundColor: theme.primary }]}
                        onPress={selectAndUploadVideo}
                    >
                        <Text style={styles.buttonText}>Seleccionar y subir vídeo</Text>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    textContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 30,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 16,
        textAlign: 'center',
    },
    description: {
        fontSize: 16,
        textAlign: 'center',
        lineHeight: 24,
    },
    actionContainer: {
        flex: 1,
        justifyContent: 'flex-start',
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    uploadButton: {
        paddingVertical: 15,
        paddingHorizontal: 30,
        borderRadius: 8,
        width: '100%',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 3,
        elevation: 3,
    },
    buttonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    loadingBox: {
        width: '100%',
        alignItems: 'center',
        padding: 20,
        gap: 16,
    },
    progresoText: {
        fontSize: 14,
        textAlign: 'center',
        lineHeight: 20,
    },
    advertencia: {
        fontSize: 12,
        textAlign: 'center',
        fontStyle: 'italic',
        marginTop: 8,
    },
});
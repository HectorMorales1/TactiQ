import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../src/context/ThemeContext'; // Importamos el contexto (Ajusta la ruta si es necesario)

export default function UploadVideoScreen() {
    const { theme } = useTheme(); 
    const { id } = useLocalSearchParams();
    const router = useRouter(); 
    const [loading, setLoading] = useState(false);

    const selectAndUploadVideo = async () => {
        try {
            // Dejamos que el usuario seleccione el vídeo para la demo visual
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ["videos"],
                allowsEditing: true,
                aspect: [16, 9],
                quality: 1,
            });

            if (result.canceled) return;

            // Simulamos la subida llamando al servidor Flask de AWS
            if (result.assets && result.assets.length > 0) {
                await uploadVideo(); 
            }
        } catch (err) {
            console.error(err);
            Alert.alert('Error', 'No se pudo seleccionar el video');
        }
    };

    const uploadVideo = async () => {
        setLoading(true);

        try {
            // Llamamos a tu servidor 
           const response = await fetch('http://3.88.218.68:5000/iniciar-analisis', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            const resultData = await response.json();
            
            if (response.ok) {
                Alert.alert('Éxito', 'Vídeo analizado correctamente. Pasando a revisión...');
                // Redirigimos a la pantalla de revisión pasando los eventos extraídos
                router.push({
                    pathname: "/review-events/[id]", 
                    params: { 
                        id: id as string, 
                        eventosIA: JSON.stringify(resultData.eventos) 
                    }
                });
            } else {
                Alert.alert('Error del Servidor', resultData.message || 'Error al procesar el vídeo');
            }
        } catch (error) {
            Alert.alert('Error', 'No se pudo conectar con AWS. Comprueba la IP y que el servidor disparador.py esté corriendo.');
            console.error(error);
        } finally {
            setLoading(false);
        }
    }

    return (
        /* Unificamos todo en un solo contenedor principal para que el fondo cubra el 100% */
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <View style={styles.textContainer}>
                <Text style={[styles.title, { color: theme.text }]}>Subir vídeo del partido</Text>
                <Text style={[styles.description, { color: theme.textSecondary }]}>
                    Aquí podrás subir el vídeo del partido para que la IA lo analice y extraiga los eventos clave como goles y sanciones.
                </Text>
            </View>
            
            <View style={styles.actionContainer}>
                {loading ? (
                    <ActivityIndicator size="large" color={theme.primary} />
                ) : (
                    /* Cambiamos el Button por TouchableOpacity para que encaje con tu diseño */
                    <TouchableOpacity 
                        style={[styles.uploadButton, { backgroundColor: theme.primary }]} 
                        onPress={selectAndUploadVideo}
                    >
                        <Text style={styles.buttonText}>Seleccionar y Subir Video</Text>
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
        padding: 20,
    },
    title: { 
        fontSize: 24, 
        fontWeight: 'bold', 
        marginBottom: 10,
        textAlign: 'center'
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
        // Sombras para darle un toque más pro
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
    }
});
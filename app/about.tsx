import { Stack } from 'expo-router';
import { Text, View } from 'react-native';

export default function AboutScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Acerca de TACTIQ' }} />

      <View>
        <Text>Información de la app</Text>
      </View>
    </>
  );
}
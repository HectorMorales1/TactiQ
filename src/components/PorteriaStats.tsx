import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext'; // Ajusta la ruta si es necesario

// Definimos la estructura de un gol recibido
interface GolRecibido {
  idZona: number;
}

interface PorteriaStatsProps {
  goles: GolRecibido[];
}

export default function PorteriaStats({ goles }: PorteriaStatsProps) {
  const { theme } = useTheme();

  const conteoZonas: Record<number, number> = { 1:0, 2:0, 3:0, 4:0, 5:0, 6:0, 7:0, 8:0, 9:0 };
  let maxGolesEnUnaZona = 0;

  goles.forEach(gol => {
    if (gol.idZona >= 1 && gol.idZona <= 9) {
      conteoZonas[gol.idZona]++;
      if (conteoZonas[gol.idZona] > maxGolesEnUnaZona) {
        maxGolesEnUnaZona = conteoZonas[gol.idZona];
      }
    }
  });

  const getBackgroundColor = (zona: number) => {
    const cantidad = conteoZonas[zona];
    if (cantidad === 0) return theme.card; 

    const opacidad = 0.2 + (0.8 * (cantidad / maxGolesEnUnaZona)); 
    return `rgba(220, 53, 69, ${opacidad})`; 
  };

  const filas = [
    [1, 2, 3],
    [4, 5, 6], 
    [7, 8, 9]  
  ];

  return (
    <View style={styles.container}>
      <Text style={[styles.titulo, { color: theme.text }]}>Mapa de goles recibidos</Text>
      
      <View style={[styles.porteriaGrid, { borderColor: theme.border }]}>
        {filas.map((fila, i) => (
          <View key={i} style={styles.fila}>
            {fila.map(zona => (
              <View 
                key={zona} 
                style={[
                  styles.celda, 
                  { 
                    borderColor: theme.border,
                    backgroundColor: getBackgroundColor(zona) 
                  }
                ]}
              >
                <Text style={[
                  styles.numero, 
                  { color: conteoZonas[zona] > 0 ? (conteoZonas[zona] === maxGolesEnUnaZona ? '#fff' : theme.text) : theme.textSecondary }
                ]}>
                  {conteoZonas[zona] > 0 ? conteoZonas[zona] : '-'}
                </Text>
              </View>
            ))}
          </View>
        ))}
      </View>
      <Text style={[styles.leyenda, { color: theme.textSecondary }]}>
        Total encajados: {goles.length}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: 15,
  },
  titulo: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  porteriaGrid: {
    borderWidth: 3,
    borderRadius: 4,
    width: 200,
    overflow: 'hidden',
  },
  fila: {
    flexDirection: 'row',
  },
  celda: {
    flex: 1,
    height: 60,
    borderWidth: 0.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  numero: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  leyenda: {
    marginTop: 8,
    fontSize: 12,
  }
});
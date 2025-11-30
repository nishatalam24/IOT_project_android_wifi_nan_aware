import React, { useEffect } from 'react';
import { View, Text, Button, StyleSheet, Animated } from 'react-native';
import { COLORS } from '../constants/theme';

// ...existing interfaces...
interface ScanPayload {
  appld?: string;
  enrol?: string;
  payload?: string;
}

function parsePayload(data: any): string | null {
  try {
    // Handle different payload formats
    if (typeof data === 'string') {
      // Try parse JSON string
      try {
        const parsed = JSON.parse(data);
        return parsed.enrol || null;
      } catch {
        return data; // Return as-is if not JSON
      }
    }
    
    // Handle object payload
    if (typeof data === 'object') {
      // Check payload property first (nested)
      if (data.payload) {
        const parsed = typeof data.payload === 'string' 
          ? JSON.parse(data.payload)
          : data.payload;
        return parsed.enrol || null;
      }
      // Direct enrol property
      return data.enrol || null;
    }
    
    return null;
  } catch (e) {
    console.warn('Failed to parse payload:', e);
    return null;
  }
}


export default function RadarScan({ scanned = [], apiStudents = [] }) {
  const rotateAnim = React.useRef(new Animated.Value(0)).current;
  const pulseAnim = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Rotation animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: true,
        }),
        Animated.timing(rotateAnim, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        })
      ])
    ).start();

    // Pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: true,
        })
      ])
    ).start();
  }, []);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg']
  });

  const scale = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.2]
  });

  const opacity = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.8, 0]
  });

  const scannedEnrols = scanned
    .map(payload => parsePayload(payload))
    .filter(enrol => enrol) as string[];

  return (
    <View style={styles.container}>
      <View style={styles.radarContainer}>
        <View style={styles.radar}>
          {/* Pulse circles */}
          <Animated.View style={[styles.pulseCircle, { 
            transform: [{ scale }],
            opacity
          }]} />
          <Animated.View style={[styles.pulseCircle, {
            transform: [{ scale: scale.interpolate({
              inputRange: [0, 1],
              outputRange: [1.2, 1.4]
            }) }],
            opacity: opacity.interpolate({
              inputRange: [0, 1],
              outputRange: [0.6, 0]
            })
          }]} />

          {/* Scanning line */}
          <Animated.View style={[
            styles.line,
            { transform: [{ rotate: spin }] }
          ]} />

          <View style={styles.centerDot} />
          
          <Text style={styles.scanText}>
            Scanning...
          </Text>
          <Text style={styles.countText}>
            Found: {scannedEnrols.length}
          </Text>
        </View>
      </View>

      <View style={styles.listContainer}>
        {scannedEnrols.map((enrol, i) => {
          const isRegistered = apiStudents.some(s => s.enrolmentNumber === enrol);
          return (
            <Animated.View 
              key={i} 
              entering={Animated.FadeInUp.delay(i * 100)}
              style={styles.row}
            >
              <Text style={[
                styles.dot,
                { color: isRegistered ? COLORS.present : COLORS.absent }
              ]}>
                ●
              </Text>
              <Text style={styles.enrol}>{enrol}</Text>
              <Text style={[
                styles.status,
                { color: isRegistered ? COLORS.present : COLORS.absent }
              ]}>
                {isRegistered ? 'Registered' : 'Unknown'}
              </Text>
            </Animated.View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: 20,
  },
  radarContainer: {
    padding: 20,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  radar: {
    width: 240,
    height: 240,
    borderRadius: 120,
    borderWidth: 2,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  pulseCircle: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 120,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  line: {
    position: 'absolute',
    left: '50%',
    top: 0,
    width: 2,
    height: '50%',
    backgroundColor: COLORS.primary,
  },
  centerDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.primary,
  },
  scanText: {
    color: COLORS.primary,
    fontWeight: '600',
    marginTop: 12,
  },
  countText: {
    color: COLORS.textLight,
    fontSize: 12,
    marginTop: 4,
  },
  listContainer: {
    width: '100%',
    marginTop: 24,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: COLORS.card,
    marginVertical: 4,
    borderRadius: 8,
  },
  dot: {
    fontSize: 24,
    marginRight: 12,
  },
  enrol: {
    flex: 1,
    fontSize: 16,
    color: COLORS.text,
  },
  status: {
    fontSize: 14,
    fontWeight: '500',
  }
});
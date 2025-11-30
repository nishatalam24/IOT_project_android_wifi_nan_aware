// import React, { useEffect, useRef, useState } from 'react';
// import { View, Text, Button, StyleSheet, Alert, ScrollView } from 'react-native';
// import client from '../api/client';
// import AttendanceTable from './AttendanceTable';
// import { NativeModules, NativeEventEmitter } from 'react-native';
// import DateTimePicker from '@react-native-community/datetimepicker';

// const { WifiAwareModule } = NativeModules;
// const wifiEmitter = WifiAwareModule ? new NativeEventEmitter(WifiAwareModule) : null;

// export default function MarkAttendance() {
//   const [status, setStatus] = useState('Idle');
//   const [foundList, setFoundList] = useState<any[]>([]);
//   const [students, setStudents] = useState<any[]>([]);
//   const [attendance, setAttendance] = useState<any[]>([]);
//   const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
//   const [showDatePicker, setShowDatePicker] = useState(false);
  
//   const startedRef = useRef(false);
//   const subscribedRef = useRef(false);
//   const listenerRef = useRef<any>(null);
//   const foundSetRef = useRef(new Set<string>());

//   useEffect(() => {
//     fetchData();
//     return () => stopAll();
//   }, []);

//   const onDateChange = (event: any, selectedDate?: Date) => {
//     setShowDatePicker(false);
//     if (selectedDate) {
//       const formattedDate = selectedDate.toISOString().slice(0, 10);
//       setDate(formattedDate);
//     }
//   };

//   const handleFound = (data: any) => {
//     const msg = data?.payload ?? data;
//     let payloadData;
    
//     try {
//       payloadData = typeof msg === 'string' ? JSON.parse(msg) : msg;
//       console.log('Received payload:', payloadData);
//     } catch (e) {
//       payloadData = msg;
//     }

//     const text = JSON.stringify(payloadData);
//     if (foundSetRef.current.has(text)) return;
    
//     foundSetRef.current.add(text);
//     setFoundList(prev => [payloadData, ...prev]);
//     setStatus('Found new device');
//   };

//   const fetchData = async () => {
//     try {
//       const [sRes, aRes] = await Promise.all([
//         client.get('/api/students'),
//         client.get('/api/attendance')
//       ]);
//       setStudents(sRes.data || []);
//       setAttendance(aRes.data || []);
//     } catch (err) {
//       console.warn(err);
//       Alert.alert('Fetch error', err.message || 'Failed to fetch data');
//     }
//   };

//   const markSelected = async () => {
//     if (foundList.length === 0) {
//       Alert.alert('No scanned students', 'Start scan and find students first');
//       return;
//     }

//     try {
//       const onlineStudents = foundList
//         .map(item => item.enrol)
//         .filter(enrol => students.some(s => s.enrolmentNumber === enrol));

//       let markedCount = 0;
//       let duplicateCount = 0;

//       for (const enrol of onlineStudents) {
//         try {
//           await client.post('/api/attendance/mark', {
//             enrolmentNumber: enrol,
//             status: 'P',
//             date
//           });
//           markedCount++;
//         } catch (err: any) {
//           if (err?.response?.data?.error?.includes('already recorded')) {
//             duplicateCount++;
//           } else {
//             throw err;
//           }
//         }
//       }

//       let message = `Marked ${markedCount} students present`;
//       if (duplicateCount > 0) {
//         message += `\n${duplicateCount} students already marked for ${date}`;
//       }
//       Alert.alert('Attendance Update', message);
      
//       await fetchData();
//     } catch (err) {
//       console.warn(err);
//       Alert.alert('Mark failed', err.message || 'Failed to mark attendance');
//     }
//   };

//   const start = async () => {
//     if (startedRef.current) {
//       Alert.alert('Already running', 'Stop first');
//       return;
//     }

//     startedRef.current = true;
//     setFoundList([]);
//     foundSetRef.current.clear();

//     try {
//       if (wifiEmitter && !listenerRef.current) {
//         listenerRef.current = wifiEmitter.addListener('WifiAwareFound', handleFound);
//       }
//       await WifiAwareModule?.subscribe();
//       subscribedRef.current = true;
//       setStatus('Scanning for students...');
//     } catch (e: any) {
//       console.warn(e);
//       setStatus('Scan failed ❌');
//       startedRef.current = false;
//     }
//   };

//   const stopAll = async () => {
//     if (listenerRef.current?.remove) {
//       listenerRef.current.remove();
//     }
//     await WifiAwareModule?.stop();
//     startedRef.current = false;
//     subscribedRef.current = false;
//     setStatus('Stopped');
//   };

//   const onlineEnrols = foundList.map(item => item.enrol);

//   return (
//     <ScrollView style={styles.container}>
//       <Text style={styles.title}>Mark Attendance</Text>
      
//       <View style={styles.dateRow}>
//         <Text style={styles.sub}>Date: {date}</Text>
//         <Button 
//           title="Change Date" 
//           onPress={() => setShowDatePicker(true)} 
//         />
//       </View>

//       {showDatePicker && (
//         <DateTimePicker
//           value={new Date(date)}
//           mode="date"
//           display="default"
//           onChange={onDateChange}
//         />
//       )}

//       <View style={styles.controls}>
//         <Button 
//           title={startedRef.current ? 'Scanning...' : 'Start Scan'} 
//           onPress={start} 
//           disabled={startedRef.current} 
//         />
//         <View style={{ width: 12 }} />
//         <Button 
//           title="Stop" 
//           onPress={stopAll} 
//           disabled={!startedRef.current} 
//         />
//       </View>

//       <Text style={styles.status}>Status: {status}</Text>

//       {foundList.length > 0 && (
//         <View style={styles.markSection}>
//           <Text style={styles.status}>
//             Found {foundList.length} students
//           </Text>
//           <Button 
//             title={`Mark Present for ${date}`} 
//             onPress={markSelected}
//           />
//         </View>
//       )}

//       <AttendanceTable 
//         students={students} 
//         attendance={attendance} 
//         scanned={onlineEnrols}
//       />
//     </ScrollView>
//   );
// }

// const styles = StyleSheet.create({
//   container: { 
//     flex: 1, 
//     padding: 16, 
//     backgroundColor: '#fff' 
//   },
//   title: { 
//     fontSize: 18, 
//     fontWeight: 'bold' 
//   },
//   sub: { 
//     marginTop: 8, 
//     color: '#333' 
//   },
//   controls: {
//     flexDirection: 'row',
//     justifyContent: 'center',
//     marginVertical: 16
//   },
//   status: {
//     textAlign: 'center',
//     marginVertical: 8,
//     color: '#666'
//   },
//   dateRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginVertical: 16,
//     paddingHorizontal: 8
//   },
//   markSection: {
//     backgroundColor: '#f0f0f0',
//     padding: 16,
//     marginVertical: 8,
//     borderRadius: 8
//   }
// });



import React, { useEffect, useRef, useState } from 'react';
import { 
  View, 
  Text, 
  Button, 
  StyleSheet, 
  Alert, 
  ScrollView,
  Animated,
  Easing 
} from 'react-native';
import client from '../api/client';
import AttendanceTable from './AttendanceTable';
import { NativeModules, NativeEventEmitter } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

const { WifiAwareModule } = NativeModules;
const wifiEmitter = WifiAwareModule ? new NativeEventEmitter(WifiAwareModule) : null;

export default function MarkAttendance() {
  const [status, setStatus] = useState('Idle');
  const [foundList, setFoundList] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [showDatePicker, setShowDatePicker] = useState(false);
  
  const startedRef = useRef(false);
  const subscribedRef = useRef(false);
  const listenerRef = useRef<any>(null);
  const foundSetRef = useRef(new Set<string>());
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fetchData();
    return () => stopAll();
  }, []);

  useEffect(() => {
    if (startedRef.current) {
      Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 3000,
          easing: Easing.linear,
          useNativeDriver: true
        })
      ).start();

      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: true
          }),
          Animated.timing(pulseAnim, {
            toValue: 0,
            duration: 1500,
            useNativeDriver: true
          })
        ])
      ).start();
    } else {
      rotateAnim.setValue(0);
      pulseAnim.setValue(0);
    }
  }, [startedRef.current]);

  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      const formattedDate = selectedDate.toISOString().slice(0, 10);
      setDate(formattedDate);
    }
  };

  const handleFound = (data: any) => {
    const msg = data?.payload ?? data;
    let payloadData;
    
    try {
      payloadData = typeof msg === 'string' ? JSON.parse(msg) : msg;
      console.log('Received payload:', payloadData);
    } catch (e) {
      payloadData = msg;
    }

    const text = JSON.stringify(payloadData);
    if (foundSetRef.current.has(text)) return;
    
    foundSetRef.current.add(text);
    setFoundList(prev => [payloadData, ...prev]);
    setStatus('Found new device');
  };

  const fetchData = async () => {
    try {
      const [sRes, aRes] = await Promise.all([
        client.get('/api/students'),
        client.get('/api/attendance')
      ]);
      setStudents(sRes.data || []);
      setAttendance(aRes.data || []);
    } catch (err) {
      console.warn(err);
      Alert.alert('Fetch error', err.message || 'Failed to fetch data');
    }
  };

  const markSelected = async () => {
    if (foundList.length === 0) {
      Alert.alert('No scanned students', 'Start scan and find students first');
      return;
    }

    try {
      const onlineStudents = foundList
        .map(item => item.enrol)
        .filter(enrol => students.some(s => s.enrolmentNumber === enrol));

      let markedCount = 0;
      let duplicateCount = 0;

      for (const enrol of onlineStudents) {
        try {
          await client.post('/api/attendance/mark', {
            enrolmentNumber: enrol,
            status: 'P',
            date
          });
          markedCount++;
        } catch (err: any) {
          if (err?.response?.data?.error?.includes('already recorded')) {
            duplicateCount++;
          } else {
            throw err;
          }
        }
      }

      let message = `Marked ${markedCount} students present`;
      if (duplicateCount > 0) {
        message += `\n${duplicateCount} students already marked for ${date}`;
      }
      Alert.alert('Attendance Update', message);
      
      await fetchData();
    } catch (err) {
      console.warn(err);
      Alert.alert('Mark failed', err.message || 'Failed to mark attendance');
    }
  };

  const start = async () => {
    if (startedRef.current) {
      Alert.alert('Already running', 'Stop first');
      return;
    }

    startedRef.current = true;
    setFoundList([]);
    foundSetRef.current.clear();

    try {
      if (wifiEmitter && !listenerRef.current) {
        listenerRef.current = wifiEmitter.addListener('WifiAwareFound', handleFound);
      }
      await WifiAwareModule?.subscribe();
      subscribedRef.current = true;
      setStatus('Scanning for students...');
    } catch (e: any) {
      console.warn(e);
      setStatus('Scan failed ❌');
      startedRef.current = false;
    }
  };

  const stopAll = async () => {
    if (listenerRef.current?.remove) {
      listenerRef.current.remove();
    }
    await WifiAwareModule?.stop();
    startedRef.current = false;
    subscribedRef.current = false;
    setStatus('Stopped');
  };

  const renderScanner = () => {
    if (!startedRef.current) return null;

    const spin = rotateAnim.interpolate({
      inputRange: [0, 1],
      outputRange: ['0deg', '360deg']
    });

    return (
      <View style={styles.scannerContainer}>
        <View style={styles.radarWrapper}>
          <Animated.View style={[
            styles.pulseCircle,
            { 
              transform: [{ scale: pulseAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [1, 1.2]
              }) }],
              opacity: pulseAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0.8, 0]
              })
            }
          ]} />
          
          <View style={styles.radar}>
            <Animated.View 
              style={[styles.line, { transform: [{ rotate: spin }] }]} 
            />
          </View>

          <View style={styles.centerDot} />
        </View>

        <Text style={styles.scanCount}>
          Scanning... Found {foundList.length} students
        </Text>
      </View>
    );
  };

  const onlineEnrols = foundList.map(item => item.enrol);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Mark Attendance</Text>
      
      <View style={styles.dateRow}>
        <Text style={styles.dateText}>Date: {date}</Text>
        <Button 
          title="Change Date" 
          onPress={() => setShowDatePicker(true)} 
          color="#1a73e8"
        />
      </View>

      {showDatePicker && (
        <DateTimePicker
          value={new Date(date)}
          mode="date"
          display="default"
          onChange={onDateChange}
        />
      )}

      <View style={styles.controls}>
        <Button 
          title={startedRef.current ? 'Scanning...' : 'Start Scan'} 
          onPress={start} 
          disabled={startedRef.current}
          color="#1a73e8"
        />
        <View style={{ width: 12 }} />
        <Button 
          title="Stop" 
          onPress={stopAll} 
          disabled={!startedRef.current}
          color="#dc2626"
        />
      </View>

      {renderScanner()}

      {foundList.length > 0 && (
        <View style={styles.markSection}>
          <Text style={styles.foundCount}>
            Found {foundList.length} students online
          </Text>
          <Button 
            title={`Mark Present for ${date}`} 
            onPress={markSelected}
            color="#15803d"
          />
        </View>
      )}

      <AttendanceTable 
        students={students} 
        attendance={attendance} 
        scanned={onlineEnrols}
        showOnlineStatus
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    padding: 16, 
    backgroundColor: '#fff'
  },
  title: { 
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 16,
    color: '#1e293b'
  },
  dateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    backgroundColor: '#f8fafc',
    padding: 12,
    borderRadius: 8
  },
  dateText: {
    fontSize: 16,
    color: '#1e293b'
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 20
  },
  scannerContainer: {
    alignItems: 'center',
    marginVertical: 20
  },
  radarWrapper: {
    width: 200,
    height: 200,
    alignItems: 'center',
    justifyContent: 'center'
  },
  radar: {
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 2,
    borderColor: '#1a73e8',
    overflow: 'hidden'
  },
  pulseCircle: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 100,
    borderWidth: 2,
    borderColor: '#1a73e8'
  },
  line: {
    position: 'absolute',
    left: '50%',
    top: 0,
    width: 2,
    height: '50%',
    backgroundColor: '#1a73e8'
  },
  centerDot: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#1a73e8'
  },
  scanCount: {
    marginTop: 16,
    fontSize: 16,
    color: '#1a73e8',
    fontWeight: '500'
  },
  markSection: {
    backgroundColor: '#f0fdf4',
    padding: 16,
    marginVertical: 16,
    borderRadius: 12,
    alignItems: 'center'
  },
  foundCount: {
    fontSize: 18,
    fontWeight: '600',
    color: '#15803d',
    marginBottom: 12
  }
});
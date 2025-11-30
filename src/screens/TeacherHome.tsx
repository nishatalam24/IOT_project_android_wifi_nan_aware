import React, { useEffect, useRef, useState } from 'react';
import { 
  View, 
  Text, 
  Button, 
  StyleSheet, 
  Alert,
  NativeModules,
  NativeEventEmitter 
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createStackNavigator } from '@react-navigation/stack';
import RegisterStudent from './RegisterStudent';
import MarkAttendance from './MarkAttendance';
import RadarScan from './RadarScan';
import AttendanceTable from './AttendanceTable';
import client from '../api/client';

const Stack = createStackNavigator();

async function doLogout(navigation: any) {
  try {
    await AsyncStorage.removeItem('enrolmentNumber');
  } catch (e) {
    // ignore
  }
  navigation.replace('Login');
}

function MainScreen({ navigation }: any) {
  const [demoScanning, setDemoScanning] = useState(false);
  const [found, setFound] = useState<string[]>([]);
  const [apiStudents, setApiStudents] = useState([]);
  const simRef = useRef<any>(null);

  const samples = ['ENR001', 'ENR002', 'ENR003', 'ENR004', 'ENR005'];

  // Fetch students on mount
  useEffect(() => {
    async function fetchStudents() {
      try {
        const res = await client.get('/api/students');
        setApiStudents(res.data || []);
      } catch (e) {
        console.warn('Failed to fetch students:', e);
      }
    }
    fetchStudents();
  }, []);

  // WifiAware listener
  useEffect(() => {
    const { WifiAwareModule } = NativeModules;
    const wifiEmitter = WifiAwareModule ? new NativeEventEmitter(WifiAwareModule) : null;

    if (!wifiEmitter) {
      console.log('No WifiAwareModule found');
      return;
    }

    const sub = wifiEmitter.addListener('WifiAwareFound', data => {
      console.log('Raw WifiAware payload:', data);
      
      let enrol = '';
      try {
        if (typeof data === 'string') {
          const parsed = JSON.parse(data);
          enrol = parsed.enrol;
        } else if (data?.payload) {
          const parsed = typeof data.payload === 'string' 
            ? JSON.parse(data.payload)
            : data.payload;
          enrol = parsed.enrol;
        }
        console.log('Extracted enrol:', enrol);
        
        if (enrol) {
          setFound(prev => {
            if (prev.includes(enrol)) return prev;
            return [enrol, ...prev];
          });
        }
      } catch (e) {
        console.warn('Parse error:', e);
      }
    });

    return () => sub?.remove();
  }, []);

  const startDemo = () => {
    if (simRef.current) return;
    setDemoScanning(true);
    simRef.current = setInterval(() => {
      const pick = samples[Math.floor(Math.random() * samples.length)];
      setFound(prev => prev.includes(pick) ? prev : [pick, ...prev]);
    }, 800);
    Alert.alert('Demo scan', 'Started simulated scan');
  };

  const stopDemo = () => {
    if (simRef.current) {
      clearInterval(simRef.current);
      simRef.current = null;
    }
    setDemoScanning(false);
    Alert.alert('Demo scan', 'Stopped');
  };

  const clearFound = () => setFound([]);

  const markSimulatedPresent = () => {
    if (!found.length) {
      Alert.alert('No students', 'No scanned enrolments to mark');
      return;
    }
    Alert.alert('Simulated mark', `Marked ${found.length} students as Present`);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Teacher Dashboard</Text>

      <View style={styles.buttonGroup}>
        <Button title="Register Student" onPress={() => navigation.navigate('RegisterStudent')} />
        <View style={{ height: 10 }} />
        <Button title="Mark Attendance" onPress={() => navigation.navigate('MarkAttendance')} />
      </View>


    </View>
  );
}

export default function TeacherHome() {
  return (
      <Stack.Navigator initialRouteName="TeacherMain"> 
      <Stack.Screen
        name="TeacherMain"  // Changed from "Main"
        component={MainScreen}
        options={({ navigation }) => ({
          headerShown: false
        })}
      />
      <Stack.Screen
        name="RegisterStudent"
        component={RegisterStudent}
        options={({ navigation }) => ({
          title: 'Register Student',
          headerRight: () => (
            <Button title="Logout" color="#c33" onPress={() => doLogout(navigation)} />
          ),
        })}
      />
      <Stack.Screen
        name="MarkAttendance"
        component={MarkAttendance}
        options={({ navigation }) => ({
          title: 'Mark Attendance',
          headerRight: () => (
            <Button title="Logout" color="#c33" onPress={() => doLogout(navigation)} />
          ),
        })}
      />
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    padding: 20, 
    backgroundColor: '#fff' 
  },
  title: { 
    fontSize: 20, 
    fontWeight: '700', 
    marginBottom: 20, 
    textAlign: 'center' 
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8
  },
  buttonGroup: {
    marginVertical: 10
  },
  scanControls: {
    flexDirection: 'row',
    marginBottom: 8
  }
});



// import React, { useEffect, useRef, useState } from 'react';
// import { 
//   View, 
//   Text, 
//   Button, 
//   StyleSheet, 
//   Alert,
//   NativeModules,
//   NativeEventEmitter,
//   TouchableOpacity 
// } from 'react-native';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { createStackNavigator } from '@react-navigation/stack';
// import Icon from 'react-native-vector-icons/FontAwesome';
// import RegisterStudent from './RegisterStudent';
// import MarkAttendance from './MarkAttendance';
// import RadarScan from './RadarScan';
// import AttendanceTable from './AttendanceTable';
// import client from '../api/client';
// import { COLORS, FONTS } from '../constants/theme';

// const Stack = createStackNavigator();

// async function doLogout(navigation: any) {
//   try {
//     await AsyncStorage.removeItem('enrolmentNumber');
//   } catch (e) {
//     // ignore
//   }
//   navigation.replace('Login');
// }

// function MainScreen({ navigation }: any) {
//   const [found, setFound] = useState<string[]>([]);
//   const [apiStudents, setApiStudents] = useState([]);

//   // Fetch students on mount
//   useEffect(() => {
//     async function fetchStudents() {
//       try {
//         const res = await client.get('/api/students');
//         setApiStudents(res.data || []);
//       } catch (e) {
//         console.warn('Failed to fetch students:', e);
//       }
//     }
//     fetchStudents();
//   }, []);

//   // WifiAware listener
//   useEffect(() => {
//     const { WifiAwareModule } = NativeModules;
//     const wifiEmitter = WifiAwareModule ? new NativeEventEmitter(WifiAwareModule) : null;

//     if (!wifiEmitter) {
//       console.log('No WifiAwareModule found');
//       return;
//     }

//     const sub = wifiEmitter.addListener('WifiAwareFound', data => {
//       console.log('Raw WifiAware payload:', data);
      
//       let enrol = '';
//       try {
//         if (typeof data === 'string') {
//           const parsed = JSON.parse(data);
//           enrol = parsed.enrol;
//         } else if (data?.payload) {
//           const parsed = typeof data.payload === 'string' 
//             ? JSON.parse(data.payload)
//             : data.payload;
//           enrol = parsed.enrol;
//         }
//         console.log('Extracted enrol:', enrol);
        
//         if (enrol) {
//           setFound(prev => {
//             if (prev.includes(enrol)) return prev;
//             return [enrol, ...prev];
//           });
//         }
//       } catch (e) {
//         console.warn('Parse error:', e);
//       }
//     });

//     return () => sub?.remove();
//   }, []);

//   return (
//     <View style={styles.container}>
//       <Text style={styles.title}>Teacher Dashboard</Text>

//       <View style={styles.cards}>
//         <TouchableOpacity 
//           style={styles.card}
//           onPress={() => navigation.navigate('RegisterStudent')}
//         >
//           <Icon name="user-plus" size={24} color={COLORS.primary} />
//           <Text style={styles.cardTitle}>Register Student</Text>
//           <Text style={styles.cardSubtitle}>Add new students</Text>
//         </TouchableOpacity>

//         <TouchableOpacity 
//           style={styles.card}
//           onPress={() => navigation.navigate('MarkAttendance')}
//         >
//           <Icon name="check-square" size={24} color={COLORS.primary} />
//           <Text style={styles.cardTitle}>Mark Attendance</Text>
//           <Text style={styles.cardSubtitle}>Record presence</Text>
//         </TouchableOpacity>
//       </View>

//       <View style={styles.scanSection}>
//         <Text style={styles.sectionTitle}>Live Scanning</Text>
//         <RadarScan 
//           scanned={found}
//           apiStudents={apiStudents}
//         />
//       </View>
//     </View>
//   );
// }

// export default function TeacherHome() {
//   return (
//     <Stack.Navigator initialRouteName="TeacherMain"> 
//       <Stack.Screen
//         name="TeacherMain"                            // Changed from "Main"
//         component={MainScreen}
//         options={({ navigation }) => ({
//           headerShown: false
//         })}
//       />
//       <Stack.Screen
//         name="RegisterStudent"
//         component={RegisterStudent}
//         options={({ navigation }) => ({
//           title: 'Register Student',
//           headerRight: () => (
//             <Button title="Logout" color="#c33" onPress={() => doLogout(navigation)} />
//           ),
//         })}
//       />
//       <Stack.Screen
//         name="MarkAttendance"
//         component={MarkAttendance}
//         options={({ navigation }) => ({
//           title: 'Mark Attendance',
//           headerRight: () => (
//             <Button title="Logout" color="#c33" onPress={() => doLogout(navigation)} />
//           ),
//         })}
//       />
//     </Stack.Navigator>
//   );
// }

// const styles = StyleSheet.create({
//   container: { 
//     flex: 1, 
//     padding: 20, 
//     backgroundColor: COLORS.background 
//   },
//   title: { 
//     ...FONTS.title,
//     marginBottom: 20, 
//     textAlign: 'center' 
//   },
//   cards: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     marginHorizontal: -8,
//     marginBottom: 24,
//   },
//   card: {
//     flex: 1,
//     margin: 8,
//     padding: 16,
//     backgroundColor: COLORS.card,
//     borderRadius: 12,
//     alignItems: 'center',
//     elevation: 2,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 1 },
//     shadowOpacity: 0.1,
//     shadowRadius: 4,
//   },
//   cardTitle: {
//     ...FONTS.subtitle,
//     color: COLORS.text,
//     marginTop: 12,
//   },
//   cardSubtitle: {
//     ...FONTS.small,
//     marginTop: 4,
//   },
//   scanSection: {
//     flex: 1,
//     backgroundColor: COLORS.background,
//   },
//   sectionTitle: {
//     ...FONTS.subtitle,
//     color: COLORS.text,
//     marginBottom: 16,
//   },
// });
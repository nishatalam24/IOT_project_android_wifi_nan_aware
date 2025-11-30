import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  Alert,
  FlatList,
  PermissionsAndroid,
  NativeModules,
  NativeEventEmitter,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import RadarScan from './RadarScan';

const { WifiAwareModule } = NativeModules;
const wifiEmitter = WifiAwareModule ? new NativeEventEmitter(WifiAwareModule) : null;
const STORAGE_KEY = 'enrolmentNumber';

export default function StudentHome({ navigation }: any) {
  const [enrolment, setEnrolment] = useState('');
  const [password, setPassword] = useState('');
  const [savedEnrol, setSavedEnrol] = useState<string | null>(null);
  const [foundList, setFoundList] = useState<string[]>([]);
  const [scanning, setScanning] = useState(false);
  const simRef = useRef<any>(null);

  useEffect(() => {
    loadSaved();
  }, []);

  useEffect(() => {
    if (!wifiEmitter) return;
    const sub = wifiEmitter.addListener('WifiAwareFound', data => {
      const payload = data?.payload ?? '';
      const enrol = typeof payload === 'string' ? payload : payload.enrolmentNumber ?? String(payload);
      if (enrol && !foundList.includes(enrol)) setFoundList(prev => [...prev, enrol]);
    });
    return () => sub.remove();
  }, [foundList]);

  const loadSaved = async () => {
    const v = await AsyncStorage.getItem(STORAGE_KEY);
    if (v) setSavedEnrol(v);
  };

  const saveEnrollment = async () => {
    if (!enrolment) {
      Alert.alert('Validation', 'Enter enrolment number');
      return;
    }
    await AsyncStorage.setItem(STORAGE_KEY, enrolment);
    setSavedEnrol(enrolment);
    setPassword('');
    Alert.alert('Saved', 'Enrolment saved locally');
  };

  const clearSaved = async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    setSavedEnrol(null);
    Alert.alert('Cleared', 'Local enrolment cleared');
  };

  const logout = async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    setSavedEnrol(null);
    setFoundList([]);
    // navigate back to Login screen
    navigation.replace?.('Login');
  };

  const requestPerms = async () => {
    try {
      await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        PermissionsAndroid.PERMISSIONS.NEARBY_WIFI_DEVICES,
        PermissionsAndroid.PERMISSIONS.ACCESS_WIFI_STATE,
        PermissionsAndroid.PERMISSIONS.CHANGE_WIFI_STATE,
      ]);
    } catch (e) {
      console.warn(e);
    }
  };

  const startBroadcast = async () => {
    const payload = savedEnrol || enrolment;
    if (!payload) {
      Alert.alert('Missing', 'No enrolment to broadcast. Save or enter one first.');
      return;
    }
    await requestPerms();
    try {
      if (!WifiAwareModule || !WifiAwareModule.publish) {
        // simulator fallback: add self to found list so teacher can detect you locally
        if (!foundList.includes(payload)) setFoundList(prev => [payload, ...prev]);
        Alert.alert('Simulator', `No native module: simulated broadcast of ${payload}`);
        return;
      }
      await WifiAwareModule.publish('attendance-v1', payload);
      Alert.alert('Broadcast', `Broadcasting enrolment: ${payload}`);
    } catch (e: any) {
      console.warn(e);
      Alert.alert('Broadcast failed', e?.message || String(e));
    }
  };

  const startSubscribe = async () => {
    await requestPerms();
    try {
      if (!WifiAwareModule || !WifiAwareModule.subscribe) {
        // start simulated scanning (adds random enrolments every 1.5s)
        if (simRef.current) clearInterval(simRef.current);
        setScanning(true);
        simRef.current = setInterval(() => {
          const samples = [savedEnrol || enrolment || 'ENR999', 'ENR001', 'ENR002', 'ENR003'];
          const pick = samples[Math.floor(Math.random() * samples.length)];
          setFoundList(prev => (prev.includes(pick) ? prev : [pick, ...prev]));
        }, 1500);
        Alert.alert('Simulator', 'No native module: running simulated scan');
        return;
      }
      await WifiAwareModule.subscribe();
      setScanning(true);
      Alert.alert('Listening', 'Subscribed for nearby broadcasters');
    } catch (e: any) {
      console.warn(e);
      Alert.alert('Subscribe failed', e?.message || String(e));
    }
  };

  const stopScan = async () => {
    try {
      if (simRef.current) {
        clearInterval(simRef.current);
        simRef.current = null;
      }
      if (WifiAwareModule && WifiAwareModule.stop) {
        await WifiAwareModule.stop();
      }
    } catch (e) {
      console.warn(e);
    } finally {
      setScanning(false);
      Alert.alert('Stopped', 'Stopped scanning');
    }
  };

  const onClearFound = () => setFoundList([]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Student</Text>

      {savedEnrol ? (
        <>
          <Text style={styles.label}>Saved enrolment:</Text>
          <Text style={styles.saved}>{savedEnrol}</Text>
          <View style={{ height: 8 }} />
          <Button title="Clear saved enrolment" onPress={clearSaved} />
        </>
      ) : (
        <>
          <TextInput placeholder="Enrolment (e.g. ENR002)" value={enrolment} onChangeText={setEnrolment} style={styles.input} autoCapitalize="characters" />
          <TextInput placeholder="Password (local only)" value={password} onChangeText={setPassword} style={styles.input} secureTextEntry />
          <Button title="Save enrolment locally" onPress={saveEnrollment} />
        </>
      )}

      <View style={{ height: 12 }} />
      <View style={styles.row}>
        <Button title="Start Broadcast" onPress={startBroadcast} />
        <View style={{ width: 12 }} />
      </View>

      <View style={{ height: 12 }} />

      <View style={{ height: 8 }} />

      <View style={{ height: 18 }} />
      <View style={styles.row}>
        <Button title="Logout" color="#c33" onPress={logout} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 18, backgroundColor: '#fff' },
  title: { fontSize: 20, fontWeight: '600', marginBottom: 12 },
  input: { borderWidth: 1, borderColor: '#ddd', padding: 10, borderRadius: 6, marginBottom: 10 },
  label: { color: '#555' },
  saved: { fontWeight: '700', fontSize: 16, marginVertical: 6 },
  sub: { marginTop: 12, fontWeight: '600' },
  item: { paddingVertical: 6 },
  row: { flexDirection: 'row', alignItems: 'center' },
});

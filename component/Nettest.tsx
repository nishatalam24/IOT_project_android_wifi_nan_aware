import React, { useState } from 'react';
import { View, Button, Text, SafeAreaView, StyleSheet } from 'react-native';
import axios from 'axios';

const API_BASE = 'http://92.5.79.20:5500';

export default function App() {
  const [status, setStatus] = useState('Idle');
  const [locations, setLocations] = useState([]);

  const sendPost = async () => {
    try {
      setStatus('Sending POST...');
      const transactionId = 'TXN12345';
      const response = await axios.post(`${API_BASE}/api/test/${transactionId}`, {
        message: 'Hello from React Native!',
      });
      console.log('POST response:', response.data);
      setStatus('✅ POST sent successfully');
    } catch (err) {
      console.error('POST error:', err.message);
      setStatus('❌ POST failed: ' + err.message);
    }
  };

  const fetchLocations = async () => {
    try {
      setStatus('Fetching locations...');
      const response = await axios.get(`${API_BASE}/route/locations`);
      console.log('GET response:', response.data);
      setLocations(response.data || []);
      setStatus('✅ Locations fetched');
    } catch (err) {
      console.error('GET error:', err.message);
      setStatus('❌ GET failed: ' + err.message);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>🌐 API Connectivity Test</Text>
      <Button title="Send POST to /api/test/:transactionId" onPress={sendPost} />
      <View style={{ height: 20 }} />
      <Button title="GET /route/locations" onPress={fetchLocations} />
      <View style={{ height: 20 }} />
      <Text>Status: {status}</Text>
      {locations.length > 0 && (
        <>
          <Text style={styles.subtitle}>📍 Locations:</Text>
          {locations.map((loc, i) => (
            <Text key={i}>• {JSON.stringify(loc)}</Text>
          ))}
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20 },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 20 },
  subtitle: { marginTop: 15, fontWeight: 'bold' },
});

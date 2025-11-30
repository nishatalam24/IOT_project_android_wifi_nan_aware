import React, { useState } from 'react';
import { View, Text, TextInput, Button, Alert, StyleSheet } from 'react-native';
import client from '../api/client';

export default function RegisterStudent({ navigation }) {
  const [enrolmentNumber, setEnrolmentNumber] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [course, setCourse] = useState('');

  const submit = async () => {
    try {
      const payload = { enrolmentNumber, password, name, course };
      const res = await client.post('/api/students/register', payload);
      Alert.alert('Success', res.data.message || 'Registered');
      navigation.goBack();
    } catch (err) {
      const msg = err?.response?.data?.message || err.message;
      Alert.alert('Register failed', msg);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Register Student</Text>
      <TextInput placeholder="ENR001" value={enrolmentNumber} onChangeText={setEnrolmentNumber} style={styles.input} />
      <TextInput placeholder="password" value={password} onChangeText={setPassword} style={styles.input} secureTextEntry />
      <TextInput placeholder="Name" value={name} onChangeText={setName} style={styles.input} />
      <TextInput placeholder="Course" value={course} onChangeText={setCourse} style={styles.input} />
      <Button title="Register" onPress={submit} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center' },
  title: { fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 10, marginBottom: 10, borderRadius: 6 },
});
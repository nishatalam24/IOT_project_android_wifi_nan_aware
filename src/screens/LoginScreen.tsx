// import React, { useState } from 'react';
// import { View, Text, TextInput, Button, StyleSheet } from 'react-native';

// export default function LoginScreen({ navigation }) {
//   const [username, setUsername] = useState('');
//   const [password, setPassword] = useState('');

//   const submit = () => {
//     if (username === 'prof1234' && password === '1234') {
//       navigation.replace('TeacherHome');
//       return;
//     }
//     // demo: any other credentials -> student
//     navigation.replace('StudentHome');
//   };

//   return (
//     <View style={styles.container}>
//       <Text style={styles.title}>Login (POC)</Text>
//       <TextInput placeholder="username" value={username} onChangeText={setUsername} style={styles.input} autoCapitalize="none" />
//       <TextInput placeholder="password" value={password} onChangeText={setPassword} style={styles.input} secureTextEntry />
//       <Button title="Login" onPress={submit} />
//       <Text style={styles.hint}>Teacher creds: prof1234 / 1234</Text>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1, justifyContent: 'center', padding: 20 },
//   title: { fontSize: 20, fontWeight: 'bold', marginBottom: 12 },
//   input: { borderWidth: 1, borderColor: '#ccc', padding: 10, marginBottom: 12, borderRadius: 6 },
//   hint: { marginTop: 12, color: '#666' },
// });
import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert } from 'react-native';
import { COLORS, FONTS } from '../constants/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function LoginScreen({ navigation }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    try {
      setLoading(true);
      
      // Clear any old data
      await AsyncStorage.clear();

      // Teacher login check
      if (username.toLowerCase() === 'prof1234' && password === '1234') {
        await AsyncStorage.setItem('userType', 'teacher');
        console.log('Teacher login success, navigating...');
        
        // Navigate to TeacherHome
        navigation.reset({
          index: 0,
          routes: [
            {
              name: 'TeacherHome',
              state: {
                routes: [
                  { name: 'TeacherMain' }
                ]
              }
            }
          ]
        });
        return;
      }

      // Student login
      if (username && password) {
        await AsyncStorage.setItem('userType', 'student');
        await AsyncStorage.setItem('enrolmentNumber', username);
        navigation.reset({
          index: 0,
          routes: [{ name: 'StudentHome' }]
        });
        return;
      }

      Alert.alert('Error', 'Please enter valid credentials');
    } catch (err) {
      console.error('Login error:', err);
      Alert.alert('Error', 'Login failed, please try again');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Attendance System</Text>
        
        <TextInput
          style={styles.input}
          placeholder="Username"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          editable={!loading}
        />
        
        <TextInput
          style={styles.input}
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          editable={!loading}
        />
        
        <Button 
          title={loading ? "Logging in..." : "Login"}
          onPress={handleLogin}
          disabled={loading}
        />

        <View style={styles.hintBox}>
          <Text style={styles.hintTitle}>Demo Credentials:</Text>
          <Text style={styles.hint}>Teacher: prof1234 / 1234</Text>
          <Text style={styles.hint}>Student: any credentials</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: COLORS.background
  },
  card: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.primary,
    textAlign: 'center',
    marginBottom: 24
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    marginBottom: 16,
    borderRadius: 8,
    backgroundColor: '#fff'
  },
  hintBox: {
    marginTop: 24,
    padding: 12,
    backgroundColor: `${COLORS.primary}10`,
    borderRadius: 8
  },
  hintTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 8
  },
  hint: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 4
  }
});
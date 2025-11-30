// import React from 'react';
// import { Button } from 'react-native';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { NavigationContainer } from '@react-navigation/native';
// import { createStackNavigator } from '@react-navigation/stack';
// import LoginScreen from './src/screens/LoginScreen';
// import TeacherHome from './src/screens/TeacherHome';
// import StudentHome from './src/screens/StudentHome';

// const Stack = createStackNavigator();

// async function doLogout(navigation: any) {
//   try {
//     await AsyncStorage.removeItem('enrolmentNumber');
//   } catch (e) {}
//   navigation.replace('Login');
// }

// export default function App() {
//   return (
//     <NavigationContainer>
//       <Stack.Navigator initialRouteName="Login">
//         <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />

//         {/* TeacherHome uses its own nested stack (shows its own headers) */}
//         <Stack.Screen
//           name="TeacherHome"
//           component={TeacherHome}
//           options={{ headerShown: false }}
//         />

//         {/* Student screen header (top bar) with logout */}
//         <Stack.Screen
//           name="StudentHome"
//           component={StudentHome}
//           options={({ navigation }) => ({
//             title: 'Student',
//             headerRight: () => <Button title="Logout" color="#c33" onPress={() => doLogout(navigation)} />,
//           })}
//         />
//       </Stack.Navigator>
//     </NavigationContainer>
//   );
// }


import React from 'react';
import { Button } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import LoginScreen from './src/screens/LoginScreen';
import TeacherHome from './src/screens/TeacherHome';
import StudentHome from './src/screens/StudentHome';
import { COLORS } from './src/constants/theme';

const Stack = createStackNavigator();

async function doLogout(navigation: any) {
  try {
    await AsyncStorage.removeItem('enrolmentNumber');
    await AsyncStorage.removeItem('userType'); // Also clear user type
  } catch (e) {
    console.warn('Logout error:', e);
  }
  // Use reset instead of replace to clear navigation history
  navigation.reset({
    index: 0,
    routes: [{ name: 'Login' }]
  });
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator 
        initialRouteName="Login"
        screenOptions={{
          headerStyle: {
            backgroundColor: COLORS.background,
            elevation: 0, // Android
            shadowOpacity: 0, // iOS
          },
          headerTintColor: COLORS.text,
          headerTitleStyle: {
            fontWeight: '600',
          },
        }}
      >
        <Stack.Screen 
          name="Login" 
          component={LoginScreen} 
          options={{ headerShown: false }} 
        />

        <Stack.Screen
          name="TeacherHome"
          component={TeacherHome}
          options={{ headerShown: false }}
        />

        <Stack.Screen
          name="StudentHome"
          component={StudentHome}
          options={({ navigation }) => ({
            title: 'Student Dashboard',
            headerRight: () => (
              <Button 
                title="Logout" 
                color={COLORS.error} 
                onPress={() => doLogout(navigation)} 
              />
            ),
          })}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
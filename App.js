import { useEffect, useState } from 'react';
import { ActivityIndicator, Button, Text, TextInput, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as SecureStore from 'expo-secure-store';
import { api, setOnExpired } from './api';
import { Details, Form, List } from './screens';

const Stack = createNativeStackNavigator();
const box = { borderWidth: 1, borderColor: '#999', padding: 12, marginBottom: 12 };

export default function App() {
  const [token, setToken] = useState(undefined);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function clear() {
    await SecureStore.deleteItemAsync('token');
    setToken(null);
  }

  useEffect(() => {
    setOnExpired(clear);
    SecureStore.getItemAsync('token').then(setToken);
  }, []);

  async function login() {
    setLoading(true);
    setError('');
    try {
      const data = await api('/login', 'POST', { email: email.trim(), password });
      await SecureStore.setItemAsync('token', data.token);
      setPassword('');
      setToken(data.token);
    } catch (e) { setError(e.message); }
    setLoading(false);
  }

  async function logout() {
    try { await api('/logout', 'POST'); } catch {}
    clear();
  }

  if (token === undefined) return <ActivityIndicator style={{ flex: 1 }} />;

  if (!token) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: 24 }}>
        <TextInput style={box} placeholder="Email" autoCapitalize="none"
          keyboardType="email-address" value={email} onChangeText={setEmail} />
        <TextInput style={box} placeholder="Password" secureTextEntry
          value={password} onChangeText={setPassword} />
        {error ? <Text style={{ color: 'red', marginBottom: 12 }}>{error}</Text> : null}
        {loading ? <ActivityIndicator /> : <Button title="Log in" onPress={login} />}
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Requests" component={List}
          options={{ headerRight: () => <Button title="Log out" onPress={logout} /> }} />
        <Stack.Screen name="Details" component={Details} />
        <Stack.Screen name="Form" component={Form} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
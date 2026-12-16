import { useEffect, useState } from 'react';
import { ActivityIndicator, Button, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as SecureStore from 'expo-secure-store';
import { api, setOnExpired } from './api';
import { Details, Form, List } from './screens';
import { Btn, colors, s } from './theme';

const Stack = createNativeStackNavigator();

export default function App() {
  const [token, setToken] = useState(undefined);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [mode, setMode] = useState('login');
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
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await api('/login', 'POST', { email: email.trim(), password });
      await SecureStore.setItemAsync('token', data.token);
      setPassword('');
      setToken(data.token);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function register() {
    if (!name.trim() || !email.trim() || !password) {
      setError('Enter your name, email, and password.');
      return;
    }
    if (password !== passwordConfirmation) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await api('/register', 'POST', {
        name: name.trim(),
        email: email.trim(),
        password,
        password_confirmation: passwordConfirmation,
      });
      if (!data.token) throw new Error(data.message || 'Account created, but no login token was returned.');
      await SecureStore.setItemAsync('token', data.token);
      setPassword('');
      setPasswordConfirmation('');
      setToken(data.token);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  function switchMode(nextMode) {
    setMode(nextMode);
    setError('');
  }

  async function logout() {
    try { await api('/logout', 'POST'); } catch {}
    await clear();
  }

  if (token === undefined) return <ActivityIndicator style={{ flex: 1 }} />;

  if (!token) {
    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.page }}
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={s.authCard}>
          <Text style={s.authTitle}>
            {mode === 'login' ? 'Student Portal' : 'Create account'}
          </Text>
          <Text style={[s.muted, { marginBottom: 20, textAlign: 'center' }]}>
            {mode === 'login' ? 'Sign in to manage your requests.' : 'Create an account to get started.'}
          </Text>
          {mode === 'register' ? (
            <TextInput
              style={[s.input, { marginBottom: 12 }]}
              placeholder="Full name"
              placeholderTextColor={colors.muted}
              autoCapitalize="words"
              value={name}
              onChangeText={setName}
            />
          ) : null}
          <TextInput
            style={[s.input, { marginBottom: 12 }]}
            placeholder="Email"
            placeholderTextColor={colors.muted}
            autoCapitalize="none"
            keyboardType="email-address"
            textContentType="emailAddress"
            value={email}
            onChangeText={setEmail}
          />
          <TextInput
            style={[s.input, { marginBottom: 12 }]}
            placeholder="Password"
            placeholderTextColor={colors.muted}
            secureTextEntry
            textContentType={mode === 'login' ? 'password' : 'newPassword'}
            value={password}
            onChangeText={setPassword}
          />
          {mode === 'register' ? (
            <TextInput
              style={[s.input, { marginBottom: 12 }]}
              placeholder="Confirm password"
              placeholderTextColor={colors.muted}
              secureTextEntry
              textContentType="newPassword"
              value={passwordConfirmation}
              onChangeText={setPasswordConfirmation}
            />
          ) : null}
          {error ? <Text style={[s.error, { marginBottom: 12 }]}>{error}</Text> : null}
          {loading ? (
            <ActivityIndicator color={colors.main} />
          ) : (
            <Btn
              title={mode === 'login' ? 'Log in' : 'Create account'}
              onPress={mode === 'login' ? login : register}
            />
          )}
          <Pressable
            onPress={() => switchMode(mode === 'login' ? 'register' : 'login')}
            style={{ alignItems: 'center', paddingTop: 8, paddingBottom: 4 }}
          >
            <Text style={{ color: colors.accent, fontWeight: '700' }}>
              {mode === 'login' ? 'Create account' : 'Already have an account? Log in'}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.card },
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: '700' },
        }}
      >
        <Stack.Screen
          name="Requests"
          component={List}
          options={{ headerRight: () => <Button title="Log out" onPress={logout} /> }}
        />
        <Stack.Screen name="Details" component={Details} />
        <Stack.Screen name="Form" component={Form} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

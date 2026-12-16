import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Button, FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api } from './api';

const page = { flex: 1, padding: 16 };
const card = { padding: 14, borderWidth: 1, borderColor: '#ccc', borderRadius: 8, marginTop: 10 };
const red = { color: 'red', marginVertical: 8 };
const TYPES = ['Certificate of Enrollment', 'Grades Copy', 'ID Replacement'];

export function List({ navigation }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try { setItems(await api('/requests')); } catch (e) { setError(e.message); }
    setLoading(false);
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  return (
    <View style={page}>
      <Button title="New request" onPress={() => navigation.navigate('Form')} />
      {error ? <Text style={red}>{error}</Text> : null}
      <FlatList
        data={items}
        keyExtractor={(i) => String(i.id)}
        refreshing={loading}
        onRefresh={load}
        ListEmptyComponent={loading ? null : <Text style={card}>No requests yet.</Text>}
        renderItem={({ item }) => (
          <Pressable style={card} onPress={() => navigation.navigate('Details', { item })}>
            <Text style={{ fontWeight: 'bold' }}>{item.type}</Text>
            <Text>{item.status}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

export function Details({ route, navigation }) {
  const { item } = route.params;

  async function remove() {
    try {
      await api(`/requests/${item.id}`, 'DELETE');
      navigation.goBack();
    } catch (e) { Alert.alert('Error', e.message); }
  }

  return (
    <View style={page}>
      <Text style={{ fontSize: 20, fontWeight: 'bold' }}>{item.type}</Text>
      <Text style={{ marginVertical: 8 }}>Status: {item.status}</Text>
      <Text style={{ marginBottom: 16 }}>{item.purpose}</Text>
      {item.status === 'pending' && (
        <>
          <Button title="Edit" onPress={() => navigation.navigate('Form', { item })} />
          <View style={{ height: 10 }} />
          <Button title="Delete" color="#a4161a" onPress={() =>
            Alert.alert('Delete request?', 'This cannot be undone.', [
              { text: 'Cancel' }, { text: 'Delete', style: 'destructive', onPress: remove },
            ])} />
        </>
      )}
    </View>
  );
}

export function Form({ route, navigation }) {
  const item = route.params?.item;
  const [type, setType] = useState(item?.type ?? TYPES[0]);
  const [purpose, setPurpose] = useState(item?.purpose ?? '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    setError('');
    try {
      await api(item ? `/requests/${item.id}` : '/requests', item ? 'PUT' : 'POST', { type, purpose });
      navigation.popToTop();
    } catch (e) {
      setError(e.message);
      setSaving(false);
    }
  }

  return (
    <View style={page}>
      {TYPES.map((t) => (
        <Pressable key={t} style={[card, t === type && { backgroundColor: '#cfe0f5' }]} onPress={() => setType(t)}>
          <Text>{t}</Text>
        </Pressable>
      ))}
      <TextInput style={[card, { minHeight: 90, marginBottom: 12 }]} multiline maxLength={500}
        placeholder="Purpose" value={purpose} onChangeText={setPurpose} />
      {error ? <Text style={red}>{error}</Text> : null}
      {saving ? <ActivityIndicator /> : <Button title="Save" onPress={save} />}
    </View>
  );
}
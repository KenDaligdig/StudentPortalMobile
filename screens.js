import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api } from './api';
import { Badge, Btn, colors, s, statusColor } from './theme';

const TYPES = ['Certificate of Enrollment', 'Grades Copy', 'ID Replacement', 'Others'];
const fmt = (d) => new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
const label = (i) => (i.type === 'Others' && i.other_type ? `Others: ${i.other_type}` : i.type);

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
    <View style={s.page}>
      <Btn title="+  New request" onPress={() => navigation.navigate('Form')} />
      {error ? <Text style={s.error}>{error}</Text> : null}
      <FlatList
        data={items}
        keyExtractor={(i) => String(i.id)}
        refreshing={loading}
        onRefresh={load}
        contentContainerStyle={{ paddingBottom: 30 }}
        ListEmptyComponent={
          loading ? null : (
            <View style={[s.card, { alignItems: 'center', paddingVertical: 30 }]}>
              <Text style={s.heading}>No requests yet</Text>
              <Text style={[s.muted, { textAlign: 'center' }]}>
                {'Tap "New request" to file your first one.'}
              </Text>
            </View>
          )
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => navigation.navigate('Details', { item })}
            style={({ pressed }) => [s.card, { flexDirection: 'row', padding: 0, overflow: 'hidden', opacity: pressed ? 0.8 : 1 }]}
          >
            <View style={{ width: 6, backgroundColor: statusColor(item.status) }} />
            <View style={{ flex: 1, padding: 16 }}>
              <Text style={s.heading}>{label(item)}</Text>
              <Text style={s.muted} numberOfLines={1}>{item.purpose}</Text>
              <Badge status={item.status} />
            </View>
          </Pressable>
        )}
      />
    </View>
  );
}

export function Details({ route, navigation }) {
  const { item } = route.params;
  const [reviewing, setReviewing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function review(status) {
    setReviewing(true);
    try {
      const updated = await api(`/requests/${item.id}/status`, 'PATCH', { status });
      navigation.setParams({ item: updated });
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setReviewing(false);
    }
  }

  function confirmReview(status) {
    const action = status === 'approved' ? 'Approve' : 'Reject';
    Alert.alert(
      `${action} request?`,
      `This will mark the request as ${status}.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: action,
          style: status === 'rejected' ? 'destructive' : 'default',
          onPress: () => review(status),
        },
      ]
    );
  }

  async function remove() {
    setDeleting(true);
    try {
      await api(`/requests/${item.id}`, 'DELETE');
      navigation.goBack();
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setDeleting(false);
    }
  }

  function confirmDelete() {
    Alert.alert('Delete request?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: remove },
    ]);
  }

  return (
    <ScrollView style={s.page}>
      <View style={s.card}>
        <Text style={s.title}>{label(item)}</Text>
        <Badge status={item.status} />
        <Text style={s.label}>Purpose</Text>
        <Text style={s.text}>{item.purpose}</Text>
        <Text style={s.label}>Filed on</Text>
        <Text style={s.text}>{fmt(item.created_at)}</Text>
        {item.has_attachment && (
          <>
            <Text style={s.label}>Attachment</Text>
            <Text style={s.text}>1 file attached</Text>
          </>
        )}
      </View>
      {item.can_review || item.status === 'pending' ? (
        <View style={[s.card, { padding: 16 }]}>
          <Text style={s.heading}>{item.can_review ? 'Admin actions' : 'Request actions'}</Text>
          {reviewing || deleting ? (
            <ActivityIndicator style={{ marginTop: 16 }} color={colors.main} />
          ) : (
            <>
              {item.can_review && item.status === 'pending' ? (
                <>
                  <Btn title="Approve request" onPress={() => confirmReview('approved')} />
                  <Btn danger title="Reject request" onPress={() => confirmReview('rejected')} />
                </>
              ) : null}
              <Btn danger title="Delete request" onPress={confirmDelete} />
            </>
          )}
        </View>
      ) : null}
      {!item.can_review && item.status !== 'pending' ? (
        <Text style={[s.muted, { textAlign: 'center', marginTop: 18 }]}>
          This request was already reviewed, so it can no longer be changed.
        </Text>
      ) : null}
    </ScrollView>
  );
}

export function Form({ route, navigation }) {
  const item = route.params?.item;
  const [type, setType] = useState(item?.type ?? TYPES[0]);
  const [other, setOther] = useState(item?.other_type ?? '');
  const [purpose, setPurpose] = useState(item?.purpose ?? '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function save() {
    if (type === 'Others' && !other.trim()) {
      setError('Please type what you want to request.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const body = { type, other_type: type === 'Others' ? other.trim() : null, purpose };
      await api(item ? `/requests/${item.id}` : '/requests', item ? 'PUT' : 'POST', body);
      navigation.popToTop();
    } catch (e) {
      setError(e.message);
      setSaving(false);
    }
  }

  return (
    <ScrollView style={s.page} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 40 }}>
      <Text style={s.label}>Document type</Text>
      {TYPES.map((t) => {
        const on = t === type;
        return (
          <Pressable key={t} onPress={() => setType(t)}
            style={{
              flexDirection: 'row', alignItems: 'center', padding: 14, marginBottom: 8, borderRadius: 12,
              borderWidth: 1.5, borderColor: on ? colors.main : colors.line,
              backgroundColor: on ? colors.mainSoft : colors.card,
            }}>
            <View style={{
              width: 22, height: 22, borderRadius: 11, borderWidth: 2, marginRight: 12,
              borderColor: on ? colors.main : colors.line, alignItems: 'center', justifyContent: 'center',
            }}>
              {on && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.main }} />}
            </View>
            <Text style={[s.text, on && { fontWeight: '700' }]}>{t}</Text>
          </Pressable>
        );
      })}

      {type === 'Others' && (
        <>
          <Text style={s.label}>What do you want to request?</Text>
          <TextInput
            style={s.input} maxLength={100}
            placeholder="e.g. Good moral certificate" placeholderTextColor={colors.muted}
            value={other} onChangeText={setOther}
          />
        </>
      )}

      <Text style={s.label}>Purpose</Text>
      <TextInput
        style={[s.input, { minHeight: 110, textAlignVertical: 'top' }]}
        multiline maxLength={500}
        placeholder="Why do you need this document?" placeholderTextColor={colors.muted}
        value={purpose} onChangeText={setPurpose}
      />
      <Text style={[s.muted, { textAlign: 'right' }]}>{purpose.length}/500</Text>
      {error ? <Text style={s.error}>{error}</Text> : null}
      {saving ? <ActivityIndicator style={{ marginTop: 20 }} color={colors.main} /> : <Btn title="Save request" onPress={save} />}
    </ScrollView>
  );
}
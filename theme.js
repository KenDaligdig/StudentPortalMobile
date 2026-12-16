import { Pressable, Text, View } from 'react-native';

export const colors = {
  main: '#4f46e5',
  mainSoft: '#eef2ff',
  accent: '#7c3aed',
  page: '#edf1ff',
  card: '#ffffff',
  line: '#dce3eb',
  text: '#243447',
  muted: '#718096',
  error: '#b91c1c',
  danger: '#b91c1c',
  dangerSoft: '#fee2e2',
};

export const s = {
  page: { flex: 1, backgroundColor: colors.page, padding: 16 },
  card: {
    backgroundColor: colors.card,
    borderColor: colors.line,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
    shadowColor: '#596ba0',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 2,
  },
  title: { color: colors.text, fontSize: 22, fontWeight: '700', marginBottom: 8 },
  heading: { color: colors.text, fontSize: 16, fontWeight: '700', marginBottom: 4 },
  text: { color: colors.text, fontSize: 16 },
  label: { color: colors.text, fontSize: 14, fontWeight: '700', marginBottom: 6, marginTop: 12 },
  muted: { color: colors.muted, fontSize: 14 },
  error: { color: colors.error, marginVertical: 8 },
  input: {
    backgroundColor: colors.card,
    borderColor: colors.line,
    borderRadius: 10,
    borderWidth: 1,
    color: colors.text,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  authCard: {
    backgroundColor: colors.card,
    borderColor: colors.line,
    borderRadius: 20,
    borderWidth: 1,
    padding: 22,
    shadowColor: '#596ba0',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 3,
  },
  authTitle: {
    color: colors.text,
    fontSize: 26,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
};

export function statusColor(status) {
  if (status === 'approved') return '#16a34a';
  if (status === 'rejected') return '#dc2626';
  return '#f59e0b';
}

export function Badge({ status }) {
  const badgeColors = {
    approved: { backgroundColor: '#dcfce7', color: '#166534' },
    rejected: { backgroundColor: '#fee2e2', color: '#991b1b' },
    pending: { backgroundColor: '#fef3c7', color: '#92400e' },
  };
  const badge = badgeColors[status] || badgeColors.pending;

  return (
    <View
      style={{
        alignSelf: 'flex-start',
        backgroundColor: badge.backgroundColor,
        borderRadius: 999,
        marginTop: 8,
        paddingHorizontal: 10,
        paddingVertical: 4,
      }}
    >
      <Text style={{ color: badge.color, fontSize: 12, fontWeight: '700', textTransform: 'capitalize' }}>
        {status || 'pending'}
      </Text>
    </View>
  );
}

export function Btn({ title, onPress, danger = false }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        alignItems: 'center',
        backgroundColor: danger ? colors.dangerSoft : colors.main,
        borderColor: danger ? '#fecaca' : colors.main,
        borderRadius: 10,
        borderWidth: 1,
        marginBottom: 12,
        opacity: pressed ? 0.82 : 1,
        paddingHorizontal: 16,
        paddingVertical: 14,
        shadowColor: danger ? colors.danger : colors.main,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: danger ? 0 : 0.18,
        shadowRadius: 6,
        elevation: danger ? 0 : 2,
      })}
      accessibilityRole="button"
    >
      <Text style={{ color: danger ? colors.danger : '#ffffff', fontSize: 16, fontWeight: '700' }}>{title}</Text>
    </Pressable>
  );
}

import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { AppCard } from '@/components/ui/AppCard';
import { patientsMock } from '@/features/reception/mockData';

export default function PatientsScreen() {
  const theme = useColorScheme() ?? 'light';
  const palette = Colors[theme];

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: palette.text }]}>Pacientes</Text>
        <Text style={[styles.subtitle, { color: palette.mutedText }]}>Cadastro rápido (UI)</Text>
      </View>

      <View style={styles.list}>
        {patientsMock.map((p) => (
          <AppCard key={p.id}>
            <Text style={[styles.name, { color: palette.text }]}>{p.name}</Text>
            <Text style={[styles.meta, { color: palette.mutedText }]}>
              {p.species}
              {p.breed ? ` • ${p.breed}` : ''}
            </Text>
            <Text style={[styles.meta, { color: palette.mutedText }]}>Tutor(a): {p.ownerName}</Text>
            {p.phone ? <Text style={[styles.meta, { color: palette.mutedText }]}>Contato: {p.phone}</Text> : null}
          </AppCard>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 18,
    gap: 14,
    maxWidth: 980,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    gap: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
  },
  subtitle: {
    fontSize: 13,
  },
  list: {
    gap: 10,
  },
  name: {
    fontSize: 16,
    fontWeight: '800',
  },
  meta: {
    fontSize: 12,
  },
});

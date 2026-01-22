import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Text } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { AppCard } from '@/components/ui/AppCard';
import { AppointmentCard } from '@/features/reception/components/AppointmentCard';
import { appointmentsMock } from '@/features/reception/mockData';

export default function DashboardScreen() {
  const theme = useColorScheme() ?? 'light';
  const palette = Colors[theme];

  const vet = appointmentsMock.filter((a) => a.kind === 'VET');
  const grooming = appointmentsMock.filter((a) => a.kind === 'GROOMING');

  return (
    <ScrollView style={{ backgroundColor: palette.background }} contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: palette.text }]}>Recepção</Text>
        <Text style={[styles.subtitle, { color: palette.mutedText }]}>Agenda do dia (UI com dados mockados)</Text>
      </View>

      <View style={styles.kpis}>
        <AppCard>
          <Text style={[styles.kpiLabel, { color: palette.mutedText }]}>Consultas</Text>
          <Text style={[styles.kpiValue, { color: palette.text }]}>{vet.length}</Text>
        </AppCard>
        <AppCard>
          <Text style={[styles.kpiLabel, { color: palette.mutedText }]}>Banho & Tosa</Text>
          <Text style={[styles.kpiValue, { color: palette.text }]}>{grooming.length}</Text>
        </AppCard>
        <AppCard>
          <Text style={[styles.kpiLabel, { color: palette.mutedText }]}>Total</Text>
          <Text style={[styles.kpiValue, { color: palette.text }]}>{appointmentsMock.length}</Text>
        </AppCard>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: palette.text }]}>Consultas com veterinário</Text>
        <View style={styles.list}>
          {vet.map((item) => (
            <AppointmentCard key={item.id} item={item} onPress={(id) => router.push({ pathname: '/modal', params: { id } })} />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: palette.text }]}>Banho & tosa</Text>
        <View style={styles.list}>
          {grooming.map((item) => (
            <AppointmentCard key={item.id} item={item} onPress={(id) => router.push({ pathname: '/modal', params: { id } })} />
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 18,
    gap: 16,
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
  kpis: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  kpiLabel: {
    fontSize: 12,
  },
  kpiValue: {
    marginTop: 2,
    fontSize: 18,
    fontWeight: '800',
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  list: {
    gap: 10,
  },
});

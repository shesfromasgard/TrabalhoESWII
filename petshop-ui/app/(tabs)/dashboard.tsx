import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useState } from 'react';

import { Text } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { AppointmentCard } from '@/features/reception/components/AppointmentCard';
import { AppointmentFilters } from '@/features/reception/components/AppointmentFilters';
import { applyAppointmentFilters, countActiveFilters, defaultAppointmentFilters } from '@/features/reception/filters';
import { useReception } from '@/features/reception/store';

export default function DashboardScreen() {
  const theme = useColorScheme() ?? 'light';
  const palette = Colors[theme];

  const { appointments } = useReception();

  const [filters, setFilters] = useState(defaultAppointmentFilters);
  const [appliedFilters, setAppliedFilters] = useState(defaultAppointmentFilters);

  const filtered = applyAppointmentFilters(appointments, appliedFilters);
  const vet = filtered.filter((a) => a.kind === 'VET');
  const grooming = filtered.filter((a) => a.kind === 'GROOMING');

  return (
    <ScrollView style={{ backgroundColor: palette.background }} contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: palette.text }]}>Recepção</Text>
        <Text style={[styles.subtitle, { color: palette.mutedText }]}>Agenda (filtros + cancelamento)</Text>
      </View>

      <AppointmentFilters
        value={filters}
        onChange={setFilters}
        onClear={() => {
          setFilters(defaultAppointmentFilters);
          setAppliedFilters(defaultAppointmentFilters);
        }}
        onApply={(next) => setAppliedFilters(next)}
      />

      <Text style={[styles.appliedHint, { color: palette.mutedText }]}>
        {countActiveFilters(appliedFilters) === 0
          ? 'Nenhum filtro aplicado'
          : `Filtros aplicados: ${countActiveFilters(appliedFilters)}`}
      </Text>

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
  appliedHint: {
    marginTop: -6,
    fontSize: 12,
  },
});

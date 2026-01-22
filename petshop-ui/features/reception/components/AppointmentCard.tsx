import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/Themed';
import { AppCard } from '@/components/ui/AppCard';
import { StatusPill } from '@/components/ui/StatusPill';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import type { Appointment } from '@/features/reception/types';
import { formatDatePtBr, formatTimeHHMM } from '@/features/reception/format';

type Props = {
  item: Appointment;
  onPress?: (id: string) => void;
};

export function AppointmentCard({ item, onPress }: Readonly<Props>) {
  const theme = useColorScheme() ?? 'light';
  const palette = Colors[theme];

  const startsAt = new Date(item.startsAtISO);

  return (
    <Pressable disabled={!onPress} onPress={() => onPress?.(item.id)} style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}>
      <AppCard>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={[styles.patient, { color: palette.text }]}>{item.patient.name}</Text>
            <Text style={[styles.meta, { color: palette.mutedText }]}>
              {item.patient.species}
              {item.patient.breed ? ` • ${item.patient.breed}` : ''}
              {' • '}
              {formatDatePtBr(startsAt)} às {formatTimeHHMM(startsAt)}
            </Text>
          </View>
          <StatusPill kind={item.kind} status={item.status} />
        </View>

        <View style={styles.body}>
          <Text style={[styles.row, { color: palette.text }]}>
            Profissional: <Text style={[styles.strong, { color: palette.text }]}>{item.professionalName}</Text>
          </Text>
          <Text style={[styles.row, { color: palette.text }]}>
            Tutor(a): <Text style={[styles.strong, { color: palette.text }]}>{item.patient.ownerName}</Text>
          </Text>
          {item.notes ? (
            <Text style={[styles.notes, { color: palette.mutedText }]} numberOfLines={2}>
              {item.notes}
            </Text>
          ) : null}
        </View>
      </AppCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  headerLeft: {
    flex: 1,
    gap: 2,
  },
  patient: {
    fontSize: 16,
    fontWeight: '800',
  },
  meta: {
    fontSize: 12,
  },
  body: {
    marginTop: 10,
    gap: 4,
  },
  row: {
    fontSize: 13,
  },
  strong: {
    fontWeight: '700',
  },
  notes: {
    marginTop: 6,
    fontSize: 12,
    lineHeight: 16,
  },
});

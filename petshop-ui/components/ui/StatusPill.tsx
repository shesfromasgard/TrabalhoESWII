import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import type { AppointmentKind, AppointmentStatus } from '@/features/reception/types';

type Props = {
  kind: AppointmentKind;
  status: AppointmentStatus;
};

function labelForKind(kind: AppointmentKind) {
  return kind === 'VET' ? 'Consulta' : 'Banho & Tosa';
}

function labelForStatus(status: AppointmentStatus) {
  switch (status) {
    case 'SCHEDULED':
      return 'Agendado';
    case 'IN_PROGRESS':
      return 'Em andamento';
    case 'DONE':
      return 'Concluído';
    case 'CANCELLED':
      return 'Cancelado';
  }
}

export function StatusPill({ kind, status }: Readonly<Props>) {
  const theme = useColorScheme() ?? 'light';
  const palette = Colors[theme];

  let bg = palette.softBg;
  let fg = palette.softText;
  if (status === 'IN_PROGRESS') {
    bg = palette.warnBg;
    fg = palette.warnText;
  } else if (status === 'CANCELLED') {
    bg = palette.dangerBg;
    fg = palette.dangerText;
  }

  return (
    <View style={[styles.pill, { backgroundColor: bg, borderColor: palette.border }]}> 
      <Text style={[styles.text, { color: fg }]}>{labelForKind(kind)}</Text>
      <Text style={[styles.dot, { color: fg }]}>•</Text>
      <Text style={[styles.text, { color: fg }]}>{labelForStatus(status)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
  dot: {
    fontSize: 12,
    fontWeight: '800',
  },
});

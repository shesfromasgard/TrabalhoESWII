import { Stack, useLocalSearchParams, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Platform, StyleSheet, View } from 'react-native';

import { Text } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { StatusPill } from '@/components/ui/StatusPill';
import { formatDatePtBr, formatTimeHHMM } from '@/features/reception/format';
import { appointmentsMock } from '@/features/reception/mockData';

export default function ModalScreen() {
  const theme = useColorScheme() ?? 'light';
  const palette = Colors[theme];
  const params = useLocalSearchParams<{ id?: string }>();
  const appointment = appointmentsMock.find((a) => a.id === params.id);

  const startsAt = appointment ? new Date(appointment.startsAtISO) : null;

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}> 
      <Stack.Screen options={{ title: 'Detalhes' }} />

      <View style={styles.wrap}>
        <AppCard>
          <View style={styles.content}>
            <Text style={[styles.title, { color: palette.text }]}>Agendamento</Text>

            {appointment ? (
              <>
                <StatusPill kind={appointment.kind} status={appointment.status} />
                <Text style={[styles.big, { color: palette.text }]}>{appointment.patient.name}</Text>
                <Text style={[styles.subtitle, { color: palette.mutedText }]}>Tutor(a): {appointment.patient.ownerName}</Text>
                <Text style={[styles.subtitle, { color: palette.mutedText }]}>Profissional: {appointment.professionalName}</Text>
                {startsAt ? (
                  <Text style={[styles.subtitle, { color: palette.mutedText }]}>
                    Data/hora: {formatDatePtBr(startsAt)} às {formatTimeHHMM(startsAt)}
                  </Text>
                ) : null}
                {appointment.notes ? (
                  <Text style={[styles.notes, { color: palette.text }]}>{appointment.notes}</Text>
                ) : null}
              </>
            ) : (
              <Text style={[styles.subtitle, { color: palette.mutedText }]}>Nenhum item encontrado para este id.</Text>
            )}

            <View style={styles.actions}>
              <AppButton label="Fechar" variant="secondary" onPress={() => router.back()} />
            </View>
          </View>
        </AppCard>
      </View>

      {/* Use a light status bar on iOS to account for the black space above the modal */}
      <StatusBar style={Platform.OS === 'ios' ? 'light' : 'auto'} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 18,
  },
  wrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    width: '100%',
    maxWidth: 640,
    gap: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: '900',
  },
  big: {
    marginTop: 4,
    fontSize: 18,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 13,
  },
  notes: {
    marginTop: 6,
    fontSize: 13,
    lineHeight: 18,
  },
  actions: {
    marginTop: 8,
  },
});

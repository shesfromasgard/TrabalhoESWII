import { Stack, useLocalSearchParams, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Platform, StyleSheet, View } from 'react-native';
import { useEffect, useState } from 'react';

import { Text } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { StatusPill } from '@/components/ui/StatusPill';
import { formatDatePtBr, formatTimeHHMM } from '@/features/reception/format';
import type { Appointment, AppointmentStatus, Species } from '@/features/reception/types';
import { apiJson } from '@/lib/api';

type ApiAgendamento = {
  id: number;
  tipoAtendimento: 'VETERINARIO' | 'BANHO' | 'TOSA';
  situacao: 'AGENDADO' | 'EM_ANDAMENTO' | 'CONCLUIDO' | 'CANCELADO';
  inicio: string;
  observacoes?: string | null;
  paciente: {
    id: number;
    nome: string;
    especie: string;
    raca?: string | null;
    tutor: {
      nome: string;
      telefone?: string | null;
    };
  };
  veterinario?: {
    nome: string;
  } | null;
};

type ApiItemResponse<T> = { item: T };

function mapSituacaoToStatus(value: ApiAgendamento['situacao']): AppointmentStatus {
  if (value === 'AGENDADO') return 'SCHEDULED';
  if (value === 'EM_ANDAMENTO') return 'IN_PROGRESS';
  if (value === 'CONCLUIDO') return 'DONE';
  return 'CANCELLED';
}

function mapEspecie(value: string): Species {
  const hay = String(value ?? '').trim().toLowerCase().normalize('NFD').replaceAll(/[\u0300-\u036f]/g, '');
  if (hay.includes('gato')) return 'GATO';
  if (hay.includes('cao') || hay.includes('cachorro')) return 'CACHORRO';
  return 'OUTRO';
}

function mapApiAgendamentoToUi(value: ApiAgendamento): Appointment {
  const kind = value.tipoAtendimento === 'VETERINARIO' ? 'VET' : 'GROOMING';

  return {
    id: String(value.id),
    kind,
    status: mapSituacaoToStatus(value.situacao),
    startsAtISO: value.inicio,
    patient: {
      id: String(value.paciente.id),
      name: value.paciente.nome,
      species: mapEspecie(value.paciente.especie),
      breed: value.paciente.raca ?? undefined,
      ownerName: value.paciente.tutor.nome,
      phone: value.paciente.tutor.telefone ?? undefined,
    },
    professionalName: value.veterinario?.nome ?? '—',
    notes: value.observacoes ?? undefined,
  };
}

export default function ModalScreen() {
  const theme = useColorScheme() ?? 'light';
  const palette = Colors[theme];
  const params = useLocalSearchParams<{ id?: string }>();
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setError(null);
        setAppointment(null);

        const id = params.id ? Number(params.id) : null;
        if (!id || !Number.isFinite(id)) {
          setError('ID inválido.');
          return;
        }

        const res = await apiJson<ApiItemResponse<ApiAgendamento>>(`/api/agendamentos/${id}`);
        const mapped = mapApiAgendamentoToUi(res.item);
        if (!cancelled) setAppointment(mapped);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Erro ao carregar agendamento.';
        if (!cancelled) setError(message);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [params.id]);

  const startsAt = appointment ? new Date(appointment.startsAtISO) : null;

  const requestCancel = () => {
    if (!appointment) return;

    if (Platform.OS === 'web') {
      // react-native-web doesn't reliably support Alert.alert.
      const w = globalThis.window;
      const ok = w ? w.confirm('Tem certeza que deseja cancelar este agendamento?') : false;
      if (!ok) return;
      cancelAppointment(appointment.id);
      if (w) w.alert('Agendamento cancelado com sucesso.');
      router.back();
      return;
    }

    Alert.alert('Cancelar agendamento', 'Tem certeza que deseja cancelar este agendamento?', [
      { text: 'Não', style: 'cancel' },
      {
        text: 'Sim, cancelar',
        style: 'destructive',
        onPress: () => {
          cancelAppointment(appointment.id);
          Alert.alert('Cancelado', 'Agendamento cancelado com sucesso.', [{ text: 'OK', onPress: () => router.back() }]);
        },
      },
    ]);
  };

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
              <Text style={[styles.subtitle, { color: palette.mutedText }]}>
                {error ?? 'Carregando...'}
              </Text>
            )}

            <View style={styles.actions}>
              {appointment && appointment.status !== 'CANCELLED' && appointment.status !== 'DONE' ? (
                <AppButton
                  label="Cancelar agendamento"
                  variant="danger"
                  onPress={requestCancel}
                />
              ) : null}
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

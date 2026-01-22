import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useEffect, useMemo, useState } from 'react';

import { Text } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { AppointmentCard } from '@/features/reception/components/AppointmentCard';
import { AppointmentFilters } from '@/features/reception/components/AppointmentFilters';
import { applyAppointmentFilters, countActiveFilters, defaultAppointmentFilters } from '@/features/reception/filters';
import type { Appointment, AppointmentStatus, Species } from '@/features/reception/types';
import { useReception } from '@/features/reception/store';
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

type ApiListResponse<T> = { items: T[] };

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

export default function DashboardScreen() {
  const theme = useColorScheme() ?? 'light';
  const palette = Colors[theme];

  const { appointments, setAppointments } = useReception();

  const [filters, setFilters] = useState(defaultAppointmentFilters);
  const [appliedFilters, setAppliedFilters] = useState(defaultAppointmentFilters);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        const res = await apiJson<ApiListResponse<ApiAgendamento>>('/api/agendamentos?limit=200');
        const mapped = (res.items ?? []).map(mapApiAgendamentoToUi);
        if (!cancelled) setAppointments(mapped);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Erro ao carregar agendamentos.';
        if (!cancelled) setError(message);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(
    () => applyAppointmentFilters(appointments, appliedFilters),
    [appointments, appliedFilters]
  );
  const vet = useMemo(() => filtered.filter((a) => a.kind === 'VET'), [filtered]);
  const grooming = useMemo(() => filtered.filter((a) => a.kind === 'GROOMING'), [filtered]);

  return (
    <ScrollView style={{ backgroundColor: palette.background }} contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: palette.text }]}>Recepção</Text>
        <Text style={[styles.subtitle, { color: palette.mutedText }]}>Agenda (filtros + cancelamento)</Text>
        {isLoading ? <Text style={[styles.subtitle, { color: palette.mutedText }]}>Carregando...</Text> : null}
        {error ? <Text style={[styles.subtitle, { color: palette.mutedText }]}>{error}</Text> : null}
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

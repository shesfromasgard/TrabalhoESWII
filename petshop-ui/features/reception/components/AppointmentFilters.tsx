import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/Themed';
import { AppCard } from '@/components/ui/AppCard';
import { AppButton } from '@/components/ui/AppButton';
import { AppChip } from '@/components/ui/AppChip';
import { CalendarModal } from '@/components/ui/CalendarModal';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { countActiveFilters, formatIsoToDateBR, parseDateBRToIso } from '@/features/reception/filters';
import type { AppointmentFiltersState, ServiceStatus, ServiceType } from '@/features/reception/filters';

type Props = {
  value: AppointmentFiltersState;
  onChange: (next: AppointmentFiltersState) => void;
  onApply: (value: AppointmentFiltersState) => void;
  onClear: () => void;
};

function toggle<T extends string>(list: readonly T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

export function AppointmentFilters({ value, onChange, onApply, onClear }: Readonly<Props>) {
  const theme = useColorScheme() ?? 'light';
  const palette = Colors[theme];

  const [open, setOpen] = useState(false);
  const [datePicker, setDatePicker] = useState<'from' | 'to' | null>(null);
  const activeCount = useMemo(() => countActiveFilters(value), [value]);

  const selectedIsoDate = useMemo(() => {
    let dateText = '';
    if (datePicker === 'from') {
      dateText = value.dateFrom;
    } else if (datePicker === 'to') {
      dateText = value.dateTo;
    }
    if (!dateText.trim()) return undefined;
    return parseDateBRToIso(dateText) ?? undefined;
  }, [datePicker, value.dateFrom, value.dateTo]);

  const setServiceType = (type: ServiceType) => {
    onChange({ ...value, serviceTypes: toggle(value.serviceTypes, type) });
  };

  const setStatus = (status: ServiceStatus) => {
    onChange({ ...value, statuses: toggle(value.statuses, status) });
  };

  return (
    <AppCard>
      <View style={styles.container}>
        <Pressable
          onPress={() => setOpen((v) => !v)}
          style={({ pressed }) => [styles.headerRow, { opacity: pressed ? 0.9 : 1 }]}>
          <View style={styles.headerLeft}>
            <Text style={[styles.title, { color: palette.text }]}>Filtros</Text>
            <Text style={[styles.meta, { color: palette.mutedText }]}>
              {activeCount === 0 ? 'Nenhum ativo' : `${activeCount} ativo(s)`}
            </Text>
          </View>
          <FontAwesome name={open ? 'chevron-up' : 'chevron-down'} size={16} color={palette.mutedText} />
        </Pressable>

        {open ? (
          <View style={styles.body}>
            <View style={styles.block}>
              <Text style={[styles.blockTitle, { color: palette.text }]}>Tipo de atendimento</Text>
              <View style={styles.chips}>
                <AppChip label="Veterinário" selected={value.serviceTypes.includes('VET')} onPress={() => setServiceType('VET')} />
                <AppChip label="Banho" selected={value.serviceTypes.includes('BANHO')} onPress={() => setServiceType('BANHO')} />
                <AppChip label="Tosa" selected={value.serviceTypes.includes('TOSA')} onPress={() => setServiceType('TOSA')} />
              </View>
            </View>

            <View style={styles.block}>
              <Text style={[styles.blockTitle, { color: palette.text }]}>Data de atendimento</Text>
              <View style={styles.dates}>
                <View style={styles.dateField}>
                  <Pressable
                    onPress={() => setDatePicker('from')}
                    style={({ pressed }) => [styles.datePressable, { borderColor: palette.border, backgroundColor: palette.card, opacity: pressed ? 0.9 : 1 }]}>
                    <Text style={[styles.dateLabel, { color: palette.mutedText }]}>De</Text>
                    <Text style={[styles.dateValue, { color: palette.text }]}>{value.dateFrom.trim() ? value.dateFrom : 'Selecionar'}</Text>
                  </Pressable>
                </View>
                <View style={styles.dateField}>
                  <Pressable
                    onPress={() => setDatePicker('to')}
                    style={({ pressed }) => [styles.datePressable, { borderColor: palette.border, backgroundColor: palette.card, opacity: pressed ? 0.9 : 1 }]}>
                    <Text style={[styles.dateLabel, { color: palette.mutedText }]}>Até</Text>
                    <Text style={[styles.dateValue, { color: palette.text }]}>{value.dateTo.trim() ? value.dateTo : 'Selecionar'}</Text>
                  </Pressable>
                </View>
              </View>
            </View>

            <View style={styles.block}>
              <Text style={[styles.blockTitle, { color: palette.text }]}>Situação</Text>
              <View style={styles.chips}>
                <AppChip label="Agendado" selected={value.statuses.includes('SCHEDULED')} onPress={() => setStatus('SCHEDULED')} />
                <AppChip label="Concluído" selected={value.statuses.includes('DONE')} onPress={() => setStatus('DONE')} />
                <AppChip label="Cancelado" selected={value.statuses.includes('CANCELLED')} onPress={() => setStatus('CANCELLED')} />
              </View>
            </View>

            <View style={styles.actions}>
              <View style={styles.actionBtn}>
                <AppButton label="Limpar" variant="secondary" onPress={() => onClear()} />
              </View>
              <View style={styles.actionBtn}>
                <AppButton label="Aplicar filtros" onPress={() => onApply(value)} />
              </View>
            </View>
          </View>
        ) : null}

        <CalendarModal
          visible={datePicker !== null}
          title={datePicker === 'from' ? 'Data inicial' : 'Data final'}
          selectedIsoDate={selectedIsoDate}
          onClose={() => setDatePicker(null)}
          onSelect={(iso) => {
            const next = formatIsoToDateBR(iso);
            if (datePicker === 'from') {
              onChange({ ...value, dateFrom: next });
            } else if (datePicker === 'to') {
              onChange({ ...value, dateTo: next });
            }
            setDatePicker(null);
          }}
        />
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  headerLeft: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 16,
    fontWeight: '900',
  },
  meta: {
    fontSize: 12,
    lineHeight: 16,
  },
  body: {
    marginTop: 4,
    gap: 14,
  },
  block: {
    gap: 8,
  },
  blockTitle: {
    fontSize: 13,
    fontWeight: '800',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  dates: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  dateField: {
    minWidth: 180,
    flexGrow: 1,
    flexBasis: 240,
  },
  datePressable: {
    height: 44,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    justifyContent: 'center',
    gap: 2,
  },
  dateLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  dateValue: {
    fontSize: 13,
    fontWeight: '800',
  },
  actions: {
    marginTop: 2,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: 10,
  },
  actionBtn: {
    minWidth: 180,
    flexGrow: 1,
    flexBasis: 240,
  },
});

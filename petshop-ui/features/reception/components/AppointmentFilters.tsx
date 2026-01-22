import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/Themed';
import { AppCard } from '@/components/ui/AppCard';
import { AppButton } from '@/components/ui/AppButton';
import { AppChip } from '@/components/ui/AppChip';
import { AppTextField } from '@/components/ui/AppTextField';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { countActiveFilters } from '@/features/reception/filters';
import type { AppointmentFiltersState, ServiceStatus, ServiceType } from '@/features/reception/filters';
import { maskDateBR } from '@/features/reception/inputMasks';

type Props = {
  value: AppointmentFiltersState;
  onChange: (next: AppointmentFiltersState) => void;
  onApply: (value: AppointmentFiltersState) => void;
  onClear: () => void;
};

function toggle<T extends string>(list: readonly T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

export function AppointmentFilters({ value, onChange }: Readonly<Props>) {
  const theme = useColorScheme() ?? 'light';
  const palette = Colors[theme];

  const [open, setOpen] = useState(false);
  const activeCount = useMemo(() => countActiveFilters(value), [value]);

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
                  <AppTextField
                    label="De"
                    value={value.dateFrom}
                    onChangeText={(t) => onChange({ ...value, dateFrom: maskDateBR(t) })}
                    placeholder="dd/mm/aaaa"
                    keyboardType="numeric"
                    maxLength={10}
                  />
                </View>
                <View style={styles.dateField}>
                  <AppTextField
                    label="Até"
                    value={value.dateTo}
                    onChangeText={(t) => onChange({ ...value, dateTo: maskDateBR(t) })}
                    placeholder="dd/mm/aaaa"
                    keyboardType="numeric"
                    maxLength={10}
                  />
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

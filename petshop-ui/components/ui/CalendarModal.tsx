import { useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';

const WEEKDAYS_PT = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'] as const;
const MONTHS_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
] as const;

function pad2(n: number) {
  return String(n).padStart(2, '0');
}

function toIsoDate(d: Date) {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function parseIsoDate(iso: string) {
  const m = /^\d{4}-\d{2}-\d{2}$/.exec(iso);
  if (!m) return null;
  const [y, mo, da] = iso.split('-').map(Number);
  const d = new Date(y, mo - 1, da);
  if (Number.isNaN(d.getTime())) return null;
  // Validate round-trip
  if (d.getFullYear() !== y || d.getMonth() !== mo - 1 || d.getDate() !== da) return null;
  return d;
}

function addMonths(d: Date, delta: number) {
  return new Date(d.getFullYear(), d.getMonth() + delta, 1);
}

function getMondayFirstDayIndex(date: Date) {
  // JS: 0=Sun..6=Sat. We want 0=Mon..6=Sun.
  const js = date.getDay();
  return (js + 6) % 7;
}

export type CalendarModalProps = {
  visible: boolean;
  title?: string;
  selectedIsoDate?: string; // YYYY-MM-DD
  onClose: () => void;
  onSelect: (isoDate: string) => void;
  isDateDisabled?: (isoDate: string) => { disabled: boolean; message?: string };
};

export function CalendarModal({
  visible,
  title = 'Selecione a data',
  selectedIsoDate,
  onClose,
  onSelect,
  isDateDisabled,
}: Readonly<CalendarModalProps>) {
  const theme = useColorScheme() ?? 'light';
  const palette = Colors[theme];

  const initialMonth = useMemo(() => {
    const parsed = selectedIsoDate ? parseIsoDate(selectedIsoDate) : null;
    const base = parsed ?? new Date();
    return new Date(base.getFullYear(), base.getMonth(), 1);
  }, [selectedIsoDate]);

  const [monthCursor, setMonthCursor] = useState<Date>(initialMonth);

  const monthLabel = `${MONTHS_PT[monthCursor.getMonth()]} ${monthCursor.getFullYear()}`;

  const days = useMemo(() => {
    const first = new Date(monthCursor.getFullYear(), monthCursor.getMonth(), 1);
    const firstIndex = getMondayFirstDayIndex(first);
    const daysInMonth = new Date(monthCursor.getFullYear(), monthCursor.getMonth() + 1, 0).getDate();

    const cells: Array<{ key: string; iso?: string; day?: number }> = [];

    for (let i = 0; i < firstIndex; i += 1) {
      cells.push({ key: `empty-${i}` });
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const d = new Date(monthCursor.getFullYear(), monthCursor.getMonth(), day);
      cells.push({ key: toIsoDate(d), iso: toIsoDate(d), day });
    }

    return cells;
  }, [monthCursor]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

        <View style={styles.sheet}>
          <AppCard>
            <View style={styles.cardContent}>
              <Text style={[styles.title, { color: palette.text }]}>{title}</Text>

              <View style={styles.monthRow}>
                <View style={styles.monthBtn}>
                  <AppButton label="◀" variant="secondary" onPress={() => setMonthCursor((d) => addMonths(d, -1))} />
                </View>
                <Text style={[styles.monthLabel, { color: palette.text }]}>{monthLabel}</Text>
                <View style={styles.monthBtn}>
                  <AppButton label="▶" variant="secondary" onPress={() => setMonthCursor((d) => addMonths(d, 1))} />
                </View>
              </View>

              <View style={styles.weekHeader}>
                {WEEKDAYS_PT.map((w) => (
                  <Text key={w} style={[styles.weekday, { color: palette.mutedText }]}>
                    {w}
                  </Text>
                ))}
              </View>

              <View style={styles.grid}>
                {days.map((cell) => {
                  if (!cell.iso || !cell.day) {
                    return <View key={cell.key} style={styles.cell} />;
                  }

                  const disabledInfo = isDateDisabled ? isDateDisabled(cell.iso) : { disabled: false };
                  const selected = selectedIsoDate === cell.iso;

                  return (
                    <Pressable
                      key={cell.key}
                      disabled={disabledInfo.disabled}
                      onPress={() => {
                        if (disabledInfo.disabled) return;
                        onSelect(cell.iso);
                      }}
                      style={({ pressed }) => {
                        let opacity = 1;
                        if (disabledInfo.disabled) {
                          opacity = 0.4;
                        } else if (pressed) {
                          opacity = 0.9;
                        }

                        return [
                          styles.cell,
                          styles.dayBtn,
                          {
                            borderColor: selected ? palette.tint : palette.border,
                            backgroundColor: selected ? palette.tint : palette.card,
                            opacity,
                          },
                        ];
                      }}>
                      <Text
                        style={{
                          color: selected ? '#fff' : palette.text,
                          fontWeight: selected ? '900' : '700',
                        }}>
                        {cell.day}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.footer}>
                <AppButton label="Fechar" variant="secondary" onPress={onClose} />
              </View>
            </View>
          </AppCard>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
  },
  sheet: {
    width: '100%',
    maxWidth: 520,
  },
  cardContent: {
    gap: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '900',
  },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  monthBtn: {
    width: 54,
  },
  monthLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '800',
  },
  weekHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  weekday: {
    width: 40,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'space-between',
  },
  cell: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayBtn: {
    borderWidth: 1,
    borderRadius: 10,
  },
  footer: {
    marginTop: 6,
    alignItems: 'flex-end',
  },
});

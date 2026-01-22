import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';

type Props = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
};

export function AppChip({ label, selected, onPress }: Readonly<Props>) {
  const theme = useColorScheme() ?? 'light';
  const palette = Colors[theme];

  const bg = selected ? palette.tint : palette.card;
  const fg = selected ? palette.onTint : palette.text;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: bg,
          borderColor: selected ? 'transparent' : palette.border,
          opacity: pressed ? 0.85 : 1,
        },
      ]}>
      <View style={styles.inner}>
        <Text style={[styles.label, { color: fg }]}>{label}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
  },
});

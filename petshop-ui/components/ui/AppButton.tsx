import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';

type Variant = 'primary' | 'secondary' | 'ghost';

type Props = {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
};

export function AppButton({ label, onPress, variant = 'primary', disabled }: Readonly<Props>) {
  const theme = useColorScheme() ?? 'light';
  const palette = Colors[theme];

  let backgroundColor: string;
  if (variant === 'primary') {
    backgroundColor = palette.tint;
  } else if (variant === 'secondary') {
    backgroundColor = palette.card;
  } else {
    backgroundColor = 'transparent';
  }
  const borderColor = variant === 'ghost' ? 'transparent' : palette.border;
  const textColor = variant === 'primary' ? palette.onTint : palette.text;

  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => {
        let opacity = 1;
        if (disabled) {
          opacity = 0.5;
        } else if (pressed) {
          opacity = 0.85;
        }

        return [
          styles.base,
          {
            backgroundColor,
            borderColor,
            opacity,
          },
        ];
      }}>
      <View style={styles.row}>
        <Text style={[styles.label, { color: textColor }]}>{label}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
});

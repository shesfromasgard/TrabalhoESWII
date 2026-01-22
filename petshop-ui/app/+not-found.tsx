import { Link, Stack } from 'expo-router';
import { StyleSheet } from 'react-native';

import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';

export default function NotFoundScreen() {
  const theme = useColorScheme() ?? 'light';
  const palette = Colors[theme];

  return (
    <>
      <Stack.Screen options={{ title: 'Página não encontrada' }} />
      <View style={[styles.container, { backgroundColor: palette.background }]}>
        <Text style={[styles.title, { color: palette.text }]}>Página não encontrada</Text>
        <Text style={[styles.subtitle, { color: palette.mutedText }]}>
          O endereço acessado não existe na aplicação.
        </Text>

        <Link href="/dashboard" style={styles.link}>
          <Text style={[styles.linkText, { color: palette.tint }]}>Ir para o dashboard</Text>
        </Link>
        <Link href="/(auth)/login" style={styles.link}>
          <Text style={[styles.linkText, { color: palette.tint }]}>Ir para o login</Text>
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    gap: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 13,
    textAlign: 'center',
    maxWidth: 420,
    lineHeight: 18,
  },
  link: {
    marginTop: 15,
    paddingVertical: 15,
  },
  linkText: {
    fontSize: 14,
  },
});

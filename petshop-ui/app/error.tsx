import { Stack, router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';

export default function ErrorScreen() {
  const theme = useColorScheme() ?? 'light';
  const palette = Colors[theme];

  return (
    <View style={[styles.page, { backgroundColor: palette.background }]}> 
      <Stack.Screen options={{ title: 'Erro' }} />

      <View style={styles.center}>
        <View style={styles.wrap}>
          <AppCard>
            <View style={styles.content}>
              <Text style={[styles.title, { color: palette.text }]}>Ops… algo deu errado</Text>
              <Text style={[styles.subtitle, { color: palette.mutedText }]}>Esta é uma tela de erro genérica (UI). Em produção, ela pode exibir um código e passos de suporte.</Text>

              <View style={styles.actions}>
                <AppButton label="Voltar ao login" onPress={() => router.replace('/login')} />
                <AppButton label="Ir ao dashboard" variant="secondary" onPress={() => router.replace('/dashboard')} />
              </View>
            </View>
          </AppCard>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    padding: 18,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wrap: {
    width: '100%',
    maxWidth: 560,
  },
  content: {
    gap: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 18,
  },
  actions: {
    marginTop: 6,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
});

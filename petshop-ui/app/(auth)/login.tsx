import { Stack, router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppTextField } from '@/components/ui/AppTextField';

export default function LoginScreen() {
  const theme = useColorScheme() ?? 'light';
  const palette = Colors[theme];

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const canSubmit = useMemo(() => email.trim().length > 0 && password.trim().length > 0, [email, password]);

  return (
    <View style={[styles.page, { backgroundColor: palette.background }]}> 
      <Stack.Screen options={{ title: 'Login', headerShown: false }} />

      <View style={styles.center}>
        <View style={styles.brand}>
          <Text style={[styles.brandTitle, { color: palette.text }]}>PetShop</Text>
          <Text style={[styles.brandSubtitle, { color: palette.mutedText }]}>Recepção</Text>
        </View>

        <View style={styles.cardWrap}>
          <AppCard>
            <View style={styles.form}>
              <Text style={[styles.formTitle, { color: palette.text }]}>Entrar</Text>
              <Text style={[styles.formHint, { color: palette.mutedText }]}>
                Digite suas credenciais para acessar o sistema.
              </Text>

              <AppTextField
                label="E-mail"
                value={email}
                onChangeText={setEmail}
                placeholder="seu.email@petshop.com"
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <AppTextField
                label="Senha"
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                secureTextEntry
              />

              <AppButton
                label="Entrar"
                onPress={() => router.replace('/dashboard')}
                disabled={!canSubmit}
              />
            </View>
          </AppCard>
        </View>

        <Text style={[styles.smallPrint, { color: palette.mutedText }]}>
          © {new Date().getFullYear()} PetShop
        </Text>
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
    gap: 18,
  },
  brand: {
    alignItems: 'center',
    gap: 6,
  },
  brandTitle: {
    fontSize: 24,
    fontWeight: '800',
  },
  brandSubtitle: {
    fontSize: 13,
  },
  cardWrap: {
    width: '100%',
    maxWidth: 420,
  },
  form: {
    gap: 12,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  formHint: {
    fontSize: 13,
    marginBottom: 6,
  },
  smallPrint: {
    fontSize: 12,
    marginTop: 6,
  },
});

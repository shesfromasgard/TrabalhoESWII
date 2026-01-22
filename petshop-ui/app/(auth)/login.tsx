import { Stack, router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppTextField } from '@/components/ui/AppTextField';
import { login } from '@/features/auth/api';
import { useAuth } from '@/features/auth/AuthContext';

export default function LoginScreen() {
  const theme = useColorScheme() ?? 'light';
  const palette = Colors[theme];

  const { user, setUser } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const canSubmit = useMemo(() => email.trim().length > 0 && password.trim().length > 0, [email, password]);

  useEffect(() => {
    if (user) {
      router.replace('/dashboard');
    }
  }, [user]);

  const onSubmit = async () => {
    if (!canSubmit || submitting) return;
    setSubmitting(true);
    setErrorText(null);
    try {
      const nextUser = await login(email, password);
      setUser(nextUser);
      router.replace('/dashboard');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Falha no login';
      setErrorText(message);
    } finally {
      setSubmitting(false);
    }
  };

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

              {errorText ? (
                <Text style={[styles.errorText, { color: palette.dangerText }]}>{errorText}</Text>
              ) : null}

              <AppButton
                label="Entrar"
                onPress={onSubmit}
                disabled={!canSubmit || submitting}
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
  errorText: {
    fontSize: 12,
    lineHeight: 16,
  },
  smallPrint: {
    fontSize: 12,
    marginTop: 6,
  },
});

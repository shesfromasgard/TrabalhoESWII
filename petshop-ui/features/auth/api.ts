import Constants from 'expo-constants';
import { Platform } from 'react-native';

import type { AuthUser } from './types';

type LoginResponseOk = {
  ok: true;
  usuario: AuthUser;
};

type LoginResponseError = {
  ok: false;
  error: string;
};

type LoginResponse = LoginResponseOk | LoginResponseError;

function getDefaultDevBaseUrl() {
  // Em dev, quando rodando no Expo Go em dispositivo físico,
  // o host do Metro costuma ser o IP da máquina (Constants.expoConfig.hostUri).
  // Usamos ele para montar a base da API (porta 3001).
  const hostUri = Constants.expoConfig?.hostUri;
  if (typeof hostUri === 'string' && hostUri.length > 0) {
    const host = hostUri.split(':')[0];
    if (host) {
      return `http://${host}:3001`;
    }
  }

  // Web/iOS simulador: localhost funciona.
  if (Platform.OS === 'web' || Platform.OS === 'ios') {
    return 'http://localhost:3001';
  }
  // Android emulator padrão: 10.0.2.2 aponta para o host.
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:3001';
  }
  // Fallback (dispositivo físico depende do IP da máquina).
  return 'http://localhost:3001';
}

export function getApiBaseUrl() {
  return process.env.EXPO_PUBLIC_API_BASE_URL ?? getDefaultDevBaseUrl();
}

export async function login(email: string, senha: string) {
  const baseUrl = getApiBaseUrl();
  let response: Response;
  try {
    response = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, senha }),
    });
  } catch {
    throw new Error(`Não foi possível conectar ao servidor (${baseUrl}).`);
  }

  const json = (await response.json()) as LoginResponse;
  if (!response.ok || !json.ok) {
    const message = 'error' in json && typeof json.error === 'string' ? json.error : 'Falha no login';
    throw new Error(message);
  }

  return json.usuario;
}

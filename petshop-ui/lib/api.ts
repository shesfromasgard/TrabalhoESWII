function defaultBaseUrl() {
  // Web: when accessing the app via LAN IP (not localhost), calling localhost would fail.
  // Use the same host as the page and assume API is on port 3001.
  const win = globalThis.window;
  if (win?.location) {
    const protocol = win.location.protocol === 'https:' ? 'https' : 'http';
    const host = win.location.hostname;
    return `${protocol}://${host}:3001`;
  }

  // Native (Expo Go / device): should be provided via EXPO_PUBLIC_API_URL.
  return 'http://localhost:3001';
}

export const API_BASE_URL = (process.env.EXPO_PUBLIC_API_URL ?? defaultBaseUrl()).replace(/\/$/, '');

type ApiErrorShape = {
  error?: string;
  message?: string;
};

export async function apiJson<T>(path: string, init?: RequestInit): Promise<T> {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${API_BASE_URL}${normalizedPath}`;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (init?.headers) {
    Object.assign(headers, init.headers);
  }

  const res = await fetch(url, {
    ...init,
    headers,
  });

  const contentType = res.headers.get('content-type') ?? '';
  const isJson = contentType.includes('application/json');
  const data = (isJson ? await res.json() : null) as unknown;

  if (!res.ok) {
    const err = data as ApiErrorShape | null;
    const message = err?.error ?? err?.message ?? `HTTP ${res.status}`;
    throw new Error(message);
  }

  return data as T;
}

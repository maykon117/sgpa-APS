// Cliente HTTP para a API do SGPA (Node/Express + PostgreSQL).
// Centraliza: URL base, token JWT (armazenado no localStorage, igual ao
// restante do app), tratamento de erro e parsing de JSON.

const API_URL = (import.meta.env.VITE_API_URL as string | undefined) || 'http://localhost:3000/api';
const TOKEN_KEY = 'sgpa:token';

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // localStorage indisponível (modo privado, etc.) — sessão não persiste
    // entre recarregamentos, mas o app continua funcionando na aba atual.
  }
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, { ...options, headers });
  } catch {
    throw new ApiError(
      'Não foi possível conectar ao servidor. Verifique sua conexão ou tente novamente em instantes.',
      0
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  let data: unknown = null;
  const texto = await response.text();
  if (texto) {
    try {
      data = JSON.parse(texto);
    } catch {
      // resposta não era JSON — segue com data = null
    }
  }

  if (!response.ok) {
    const corpo = data as { erro?: string } | null;
    const mensagem = corpo?.erro || `Erro ${response.status} ao comunicar com o servidor.`;
    throw new ApiError(mensagem, response.status);
  }

  return data as T;
}

export const api = {
  get: <T>(path: string) => request<T>(path, { method: 'GET' }),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'POST', body: body !== undefined ? JSON.stringify(body) : undefined }),
  put: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PUT', body: body !== undefined ? JSON.stringify(body) : undefined }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PATCH', body: body !== undefined ? JSON.stringify(body) : undefined }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};

import type {
  ApiEnvelope,
  AuthPayload,
  GenerationResult,
  HistoryPayload,
  LyricsInput,
  PromptInput,
  User,
} from './types';

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') ||
  (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:3001');

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

function getCsrfToken(): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(/(?:^|;\s*)csrf_token=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : null;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const method = (options.method || 'GET').toUpperCase();
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string> | undefined),
  };

  if (options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    const csrf = getCsrfToken();
    if (csrf) headers['X-CSRF-Token'] = csrf;
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    method,
    headers,
    credentials: 'include',
  });

  let payload: ApiEnvelope<T> | null = null;
  const text = await res.text();
  if (text) {
    try {
      payload = JSON.parse(text) as ApiEnvelope<T>;
    } catch {
      // non-JSON response
    }
  }

  if (!res.ok) {
    const message =
      (payload && typeof payload.message === 'string' && payload.message) ||
      res.statusText ||
      'Request failed';
    throw new ApiError(message, res.status, payload);
  }

  // Backend wraps responses as { success, message, data, ... }
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return payload.data as T;
  }

  return payload as unknown as T;
}

export const api = {
  signup(email: string, password: string) {
    return request<AuthPayload>('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  login(email: string, password: string) {
    return request<AuthPayload>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  logout() {
    return request<null>('/api/auth/logout', { method: 'POST' });
  },

  getBalance() {
    return request<{ credits: number }>('/api/users/balance');
  },

  generateLyrics(input: LyricsInput) {
    return request<GenerationResult>('/api/generations/lyrics', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  generatePrompt(input: PromptInput) {
    return request<GenerationResult>('/api/generations/prompt', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  getHistory(params?: { page?: number; limit?: number; type?: 'lyrics' | 'prompt' }) {
    const q = new URLSearchParams();
    if (params?.page) q.set('page', String(params.page));
    if (params?.limit) q.set('limit', String(params.limit));
    if (params?.type) q.set('type', params.type);
    const suffix = q.toString() ? `?${q.toString()}` : '';
    return request<HistoryPayload>(`/api/generations/history${suffix}`);
  },

  getGeneration(id: string) {
    return request<import('./types').GenerationHistoryItem>(`/api/generations/${encodeURIComponent(id)}`);
  },
};

export function getStoredUser(): User | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem('muse_user');
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export function storeUser(user: User | null) {
  if (typeof window === 'undefined') return;
  if (user) localStorage.setItem('muse_user', JSON.stringify(user));
  else localStorage.removeItem('muse_user');
}

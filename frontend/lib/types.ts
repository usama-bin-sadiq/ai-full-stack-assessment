export type GenerationType = 'lyrics' | 'prompt';

export interface User {
  id: string;
  email: string;
  credits: number;
}

export interface AuthPayload {
  accessToken: string;
  user: User;
}

export interface GenerationResult {
  output: string;
  creditsRemaining: number;
}

export interface GenerationHistoryItem {
  id: string;
  userId?: string;
  type: GenerationType;
  inputs: Record<string, unknown>;
  output: string;
  createdAt: string;
}

export interface HistoryMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface HistoryPayload {
  items: GenerationHistoryItem[];
  meta: HistoryMeta;
}

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
  path: string;
}

export interface LyricsInput {
  topic: string;
  genre: string;
  mood: string;
  language: string;
}

export interface PromptInput {
  idea: string;
  genre: string;
  mood: string;
  instruments: string;
  vocalStyle: string;
  tempo: string;
}

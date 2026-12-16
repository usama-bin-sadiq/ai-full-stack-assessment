export interface GenerateLyricsRequest {
  topic: string;
  genre: string;
  mood: string;
  language: string;
}

export interface GeneratePromptRequest {
  idea: string;
  genre: string;
  mood: string;
  instruments: string;
  vocalStyle: string;
  tempo: string;
}

export interface GenerationResponse {
  output: string;
  creditsRemaining: number;
}

export interface GenerationHistoryItem {
  id: string;
  type: 'lyrics' | 'prompt';
  inputs: Record<string, unknown>;
  output: string;
  createdAt: string;
}

export interface CreditBalanceResponse {
  credits: number;
}

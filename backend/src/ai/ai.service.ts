import { Injectable, Logger } from '@nestjs/common';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { Messages } from '../common/constants/messages.constant';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private genAI: GoogleGenerativeAI;
  private model: any;

  private async generateWithRetry(prompt: string, attempts = 2): Promise<string> {
    let lastError: unknown;
    for (let i = 0; i < attempts; i++) {
      try {
        const result = await this.model.generateContent(prompt);
        const response = await result.response;
        return response.text();
      } catch (error: any) {
        lastError = error;
        const msg = String(error?.message || error);
        const transient = msg.includes('[503]') || msg.includes('[429]') || msg.includes('high demand');
        if (!transient || i === attempts - 1) throw error;
        this.logger.warn(`Gemini transient error, retrying (${i + 1}/${attempts})...`);
        await new Promise((r) => setTimeout(r, 1500 * (i + 1)));
      }
    }
    throw lastError;
  }

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      this.logger.error('GEMINI_API_KEY is not set');
      throw new Error('GEMINI_API_KEY is not configured');
    }
    // Default to a currently supported Gemini model (see https://ai.google.dev/gemini-api/docs/models/gemini).
    // Override with GEMINI_MODEL in env if needed.
    const modelName = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
    this.genAI = new GoogleGenerativeAI(apiKey);
    this.model = this.genAI.getGenerativeModel({ model: modelName });
    this.logger.log(`Gemini model configured: ${modelName}`);
  }

  async generateLyrics(dto: {
    topic: string;
    genre: string;
    mood: string;
    language: string;
  }): Promise<string> {
    try {
      const prompt = `Write original song lyrics about "${dto.topic}" in the ${dto.genre} genre, with a ${dto.mood} mood, in the ${dto.language} language. Include verses, a chorus, and a bridge. Make it creative and expressive.`;
      return await this.generateWithRetry(prompt);
    } catch (error) {
      this.logger.error('Failed to generate lyrics', error instanceof Error ? error.stack : String(error));
      throw new Error(Messages.GENERATION_FAILED);
    }
  }

  async generateMusicPrompt(dto: {
    idea: string;
    genre: string;
    mood: string;
    instruments: string;
    vocalStyle: string;
    tempo: string;
  }): Promise<string> {
    try {
      const prompt = `Create a detailed AI music generation prompt based on this idea: "${dto.idea}".

Include the following details:
- Genre: ${dto.genre}
- Mood: ${dto.mood}
- Instruments: ${dto.instruments}
- Vocal style: ${dto.vocalStyle}
- Tempo/energy: ${dto.tempo}

Write a descriptive, ready-to-use prompt that an AI music generator can understand. Be specific about sound design, arrangement, and production style.`;
      return await this.generateWithRetry(prompt);
    } catch (error) {
      this.logger.error('Failed to generate music prompt', error instanceof Error ? error.stack : String(error));
      throw new Error(Messages.GENERATION_FAILED);
    }
  }
}

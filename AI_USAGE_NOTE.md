# AI Usage Note

## Tools Used

- **AI coding assistant (Codex/ChatGPT-style workflow)** for:
  - scaffolding Next.js/NestJS components and API client code
  - drafting Gemini prompts for lyrics and music-prompt generation
  - debugging UI/layout issues and deployment config (Render)
- **Google Gemini API** (`@google/generative-ai`, default `gemini-3.8-flash`, configurable via `GEMINI_MODEL`) for the app’s AI features

## Important Prompts Used

1. "Build a Next.js frontend for this NestJS API (auth, lyrics generation, music prompt generation, credits, history) with loading/error states."
2. "Create a Gemini prompt that generates structured song lyrics from topic, genre, mood, and language."
3. "Create a Gemini prompt that produces a detailed AI music-generation prompt from idea, genre, mood, instruments, vocal style, and tempo."
4. "Set up a Render blueprint for a NestJS backend + Next.js frontend + Postgres and note required env vars."

## Verification / Fixes

- Reviewed and adapted AI-generated code to match the actual backend contract (cookie auth + CSRF header + wrapped API responses).
- Fixed incorrect frontend auth handling (HttpOnly cookie / CSRF) and aligned UI behavior with backend credit rules.
- Confirmed no hardcoded generation outputs are used; lyrics/prompts come from Gemini API calls on the backend.

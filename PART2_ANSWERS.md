# Part 2 — Short Technical Questions

**1. How did you find and select your free AI model/API? What are its limitations, and how would you replace it with another provider later?**

I compared free options including Google Gemini, Groq, Hugging Face Inference, and local Ollama. I chose Google Gemini (via `@google/generative-ai`, default model `gemini-3.8-flash`, configurable with `GEMINI_MODEL`) because it has a free API tier, one key supports both lyric and prompt generation, and it can be called server-side from NestJS so the key is never exposed to the browser. Limitations: free-tier rate limits/quota, occasional 429/503 “high demand” errors, model deprecation/availability changes, and no production SLA. To replace it, I would keep the controller/DTO contract the same and swap only the AI provider logic inside `backend/src/ai/ai.service.ts` (or behind a small provider interface) so the rest of the app is unchanged.

**2. Two generation requests arrive simultaneously when a user has only enough credits for one. How would you prevent both requests from using those credits?**

I would handle this atomically in the database with a transaction: start a transaction, lock the user row with `SELECT ... FOR UPDATE`, re-check `credits >= cost`, deduct credits, and commit before calling the AI. Because PostgreSQL row locks serialize concurrent transactions for the same user, only one request can pass the credit check; the other sees the updated balance and returns an insufficient-credits error. If the AI call fails after deduction, I would refund credits in a compensating update/transaction so failed requests do not consume credits.

**3. Which AI coding tools did you use? Give one example where an AI tool helped and one example where its output was incorrect or needed fixing.**

I used AI coding assistants (ChatGPT/Claude/Cursor-style workflow) to speed up NestJS boilerplate, frontend form structure, and prompt drafting for the music/lyrics generators. It helped by quickly scaffolding the module/controller/service shape and a basic React UI, which I then adapted to the real API contract. One incorrect output was frontend auth code that tried to read a HttpOnly JWT cookie from JavaScript and didn’t send CSRF/credentials correctly; I fixed it by using `credentials: 'include'`, sending the `X-CSRF-Token` header from the readable CSRF cookie, and matching the backend’s wrapped response format.

**4. How would you introduce a monthly subscription with recurring credits using Stripe? What would the main implementation steps be?**

I would create Stripe Products/Prices for monthly plans, then add a NestJS endpoint that creates a Stripe Checkout Session for the signed-in user. On success, I’d store `stripeCustomerId` and `subscriptionId` on the user and use Stripe webhooks (`checkout.session.completed`, `invoice.paid` / `invoice.payment_succeeded`) to add monthly credits idempotently (using event IDs to avoid double-crediting). I’d also add a Stripe Customer Portal route for cancel/update and a small billing UI showing plan status, next renewal, and credit grants. All webhook handling would be server-side with signature verification.

**5. Your application is live but suddenly becomes slow. What would you investigate first?**

I would first check backend logs/metrics and the slowest endpoint to separate DB, AI, or app issues. Then I’d inspect PostgreSQL (slow queries, missing indexes on `generations(userId, createdAt)`, connection limits/pool saturation) and Gemini API latency/rate-limit errors since generation depends on an external call. I’d also check Render/Vercel cold starts, memory/CPU, and frontend network waterfalls (duplicate requests). The most likely bottlenecks are the external AI call and database/query pressure.

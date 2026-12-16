Developer Assessment AI-Native Full-Stack Developer \| December 2026
This is a time-boxed, practical exercise. It will help us understand how
you build, debug and explain a small AI-powered application.

Two parts: Build a mini application and answer five short technical
questions.

AI tools are allowed. You may use free versions of ChatGPT, Gemini,
Claude, Cursor or other AI coding assistants. Do not use paid AI plans,
paid API keys or services that require paid usage. You should understand
and be able to explain everything you submit.

Part 1: Build a Mini AI Songwriting Studio Build a small, responsive
Next.js application with two AI-powered features.

Feature 1: Lyric Generator Users should be able to enter: • Song topic
or idea • Music genre (Pop, Rap, Rock, R&B;, etc.) • Mood (Happy, Sad,
Romantic, Energetic, etc.) • Language When the user clicks Generate
Lyrics, the application should generate song lyrics using an AI model.

Feature 2: Music Prompt Generator Users should be able to enter a music
idea and select details such as: • Genre • Mood • Instruments • Vocal
style • Tempo or energy When the user clicks Generate Prompt, the
application should create a detailed music-generation prompt that could
be used with an AI music generator.

AI model/API research Find and integrate a genuinely free AI model or
API that can support both features. You can use a free API tier or a
locally running model. Research the available options, verify the
current free usage conditions, and briefly explain why you selected your
provider. Do not use a paid API or hardcoded sample responses as a
substitute for AI generation.

Credits system • Every new user starts with 10 credits. • Generating
lyrics costs 5 credits.

AI-Native Full-Stack Developer Assessment

Page 1

• Generating a music prompt costs 2 credits. • Credits are deducted only
after a successful generation. • Users cannot generate content if they
do not have enough credits. • Failed AI requests must not consume
credits. • The current credit balance should be visible in the
application.

Basic application requirements • Simple signup/login functionality. •
Store generated lyrics and prompts in a database. • Show a history of
previous generations. • Keep AI API keys on the server, not in browser
code. • Handle loading states and API errors. • Make the interface clean
and mobile-friendly. Suggested stack: Next.js, TypeScript, Tailwind CSS
and PostgreSQL. You can use Supabase or Neon for the database and free
hosting options such as Vercel. You do not need to implement payments,
subscriptions, email verification or an admin panel.

Part 2: Short technical questions Answer each question in 3--6
sentences, in your own words. 1. How did you find and select your free
AI model/API? What are its limitations, and how would you replace it
with another provider later? 2. Two generation requests arrive
simultaneously when a user has only enough credits for one. How would
you prevent both requests from using those credits? 3. Which AI coding
tools did you use? Give one example where an AI tool helped and one
example where its output was incorrect or needed fixing. 4. How would
you introduce a monthly subscription with recurring credits using
Stripe? What would the main implementation steps be? 5. Your application
is live but suddenly becomes slow. What would you investigate first?

What to submit • Live application link, or a short screen recording if
deployment is not possible. • GitHub repository link (private
repositories are fine; please invite us). • Test login credentials. •
Answers to the five technical questions. • The AI model/API you selected
and its free-tier or local setup details. • A short AI usage note
listing the tools you used and a few important prompts. • Three things
you would improve if you had another two hours. Please include basic
setup instructions in your README.

AI-Native Full-Stack Developer Assessment

Page 2



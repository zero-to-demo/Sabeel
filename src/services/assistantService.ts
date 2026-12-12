/**
 * Client for the AI assistant. It talks to OUR server only (never to Gemini or Qaf
 * directly), so no secret key is ever in the app.
 *
 * Set the server's address in the Expo env (not a secret; it is public):
 *   EXPO_PUBLIC_ASSISTANT_URL=https://your-server.example.com
 * If it is missing, or the server is down or slow, the Ask screen gets a friendly
 * `unavailable` response and the rest of the app is unaffected.
 */
import type { AssistantLanguage, AssistantResponse } from '../types/content';

const BASE_URL = (process.env.EXPO_PUBLIC_ASSISTANT_URL ?? '').replace(/\/+$/, '');
// Render's free plan sleeps when idle and takes about 50 s to wake, so allow a minute.
const TIMEOUT_MS = 60_000;

const UNAVAILABLE: Record<AssistantLanguage, string> = {
  en: 'The assistant is not available right now. Please try again later.',
  ur: 'اسسٹنٹ اس وقت دستیاب نہیں۔ براہِ کرم بعد میں کوشش کریں۔',
};

export function assistantEnabled(): boolean {
  return BASE_URL.length > 0;
}

export async function askAssistant(question: string, language: AssistantLanguage = 'en'): Promise<AssistantResponse> {
  const fail = (): AssistantResponse => ({ kind: 'unavailable', message: UNAVAILABLE[language], sources: [] });
  if (!assistantEnabled()) return fail();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${BASE_URL}/api/assistant`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: question.trim(), language }),
      signal: controller.signal,
    });
    // 200 and 429 both carry an AssistantResponse; anything else is a failure.
    if (res.status === 200 || res.status === 429) {
      const data = (await res.json()) as AssistantResponse;
      if (data && typeof data.kind === 'string' && typeof data.message === 'string') {
        return { ...data, sources: Array.isArray(data.sources) ? data.sources : [] };
      }
    }
    return fail();
  } catch {
    return fail();
  } finally {
    clearTimeout(timer);
  }
}

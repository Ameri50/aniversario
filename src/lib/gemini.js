import { SYSTEM_PROMPT } from '../data/chat.js';

const API_KEY = 'AQ.Ab8RN6I1O7nKuk_lXSBwZsnN2QgbJ2z07gDtDiMAfzbAzg9ZaA';
const MODELS = ['gemini-3.8-flash', 'gemini-3.8-flash', 'gemini-3.7-flash'];

const delay = (milliseconds) =>
  new Promise((resolve) => {
    window.setTimeout(resolve, milliseconds);
  });

export async function askGemini(contents) {
  const body = {
    systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents,
    generationConfig: {
      thinkingConfig: { thinkingBudget: 0 },
      temperature: 0.55,
      maxOutputTokens: 320,
    },
  };

  let lastError = new Error('Sin respuesta');

  for (let attempt = 0; attempt < MODELS.length; attempt += 1) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${MODELS[attempt]}:generateContent?key=${API_KEY}`;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 10000);

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      if (!response.ok) {
        lastError = new Error(`HTTP ${response.status}`);
        if (response.status === 429 || response.status >= 500) {
          await delay(600 * (attempt + 1));
          continue;
        }
        throw lastError;
      }

      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts
        ?.map((part) => part.text)
        .filter(Boolean)
        .join('')
        .trim();

      if (text) return text;
      lastError = new Error('Respuesta vacía');
    } catch (error) {
      lastError = error;
    } finally {
      window.clearTimeout(timeout);
    }

    await delay(600 * (attempt + 1));
  }

  throw lastError;
}

// Browser-safe Gemini client for Vite/React
// Install: npm install @google/genai

import { GoogleGenAI } from '@google/genai';

// Read API key from Vite env (never hardcode secrets)
const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

if (!apiKey) {
  // Warn once during dev if env is missing
  // Define VITE_GEMINI_API_KEY in your .env (not committed) or environment
  console.warn('VITE_GEMINI_API_KEY is not set');
}

export const isGeminiConfigured = Boolean(apiKey);

// Simple text generation helper
export async function generateText(prompt) {
  if (!prompt || typeof prompt !== 'string') {
    throw new Error('prompt must be a non-empty string');
  }
  if (!isGeminiConfigured) {
    return 'Gemini API key is not set. Create a .env with:\nVITE_GEMINI_API_KEY=your_api_key_here\nThen restart the dev server.';
  }

  const model = 'gemini-1.5-flash';

  const ai = new GoogleGenAI({ apiKey });
  const res = await ai.models.generateContent({
    model,
    contents: [
      {
        role: 'user',
        parts: [{ text: prompt }],
      },
    ],
  });

  // Try SDK response shapes defensively
  const text =
    (res?.response && typeof res.response.text === 'function' && res.response.text()) ||
    res?.text ||
    '';

  return text;
}

// Example usage in components:
// import { generateText } from '@/config/gemini';
// const output = await generateText('Hello Gemini!');
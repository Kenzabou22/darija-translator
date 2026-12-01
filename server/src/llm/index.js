import { GeminiClient } from './geminiClient.js';
import { OllamaClient } from './ollamaClient.js';

export function createLlm(env = process.env) {
  switch ((env.LLM_PROVIDER || 'gemini').toLowerCase()) {
    case 'ollama':
      return new OllamaClient({ url: env.OLLAMA_URL, model: env.OLLAMA_MODEL });
    case 'gemini':
      return new GeminiClient({ apiKey: env.GEMINI_API_KEY, model: env.GEMINI_MODEL });
    default:
      throw new Error(`Unknown LLM_PROVIDER: ${env.LLM_PROVIDER}`);
  }
}

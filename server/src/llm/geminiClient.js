/** Google Gemini provider (free tier available). */
export class GeminiClient {
  constructor({ apiKey, model = 'gemini-2.5-flash' }) {
    if (!apiKey) throw new Error('GEMINI_API_KEY is missing');
    this.apiKey = apiKey;
    this.model = model;
  }

  async complete(system, prompt) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': this.apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2 }
      })
    });
    if (!res.ok) throw new Error(`Gemini ${res.status}: ${await res.text()}`);
    const data = await res.json();
    return (data.candidates?.[0]?.content?.parts ?? []).map((p) => p.text).join('').trim();
  }
}

/** Local lightweight LLM provider via Ollama. */
export class OllamaClient {
  constructor({ url = 'http://localhost:11434', model = 'qwen2.5:3b' }) {
    this.url = url;
    this.model = model;
  }

  async complete(system, prompt) {
    const res = await fetch(`${this.url}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: this.model,
        stream: false,
        options: { temperature: 0.2 },
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: prompt }
        ]
      })
    });
    if (!res.ok) throw new Error(`Ollama ${res.status}: ${await res.text()}`);
    return ((await res.json()).message?.content ?? '').trim();
  }
}

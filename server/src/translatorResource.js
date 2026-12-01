import { Router } from 'express';

const MAX_CHARS = 5000;

const SYSTEM_PROMPT = `You are a professional translator specialised in Moroccan Arabic (Darija, ISO 639-3: ary).
Translate the user's text into natural, everyday Moroccan Darija, not Modern Standard Arabic.
Keep names, numbers, URLs and code unchanged. Preserve line breaks.
Output ONLY the translation, with no explanation, quotes or markdown.`;

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/**
 * REST endpoint "TranslatorResource" (equivalent of a JAX-RS resource class).
 *   POST /api/translate   { "text": "...", "source": "en", "script": "arabic|latin" }
 *   GET  /api/translate?text=...&source=en&script=arabic
 */
export class TranslatorResource {
  constructor(llm) {
    this.llm = llm;
  }

  /** Business method: translate a text into Darija using the LLM. */
  async translate(text, source = 'auto', script = 'arabic') {
    if (typeof text !== 'string' || !text.trim()) throw new HttpError(400, '"text" is required');
    if (text.length > MAX_CHARS) throw new HttpError(413, `Text too long (max ${MAX_CHARS} chars)`);
    if (!['arabic', 'latin'].includes(script)) throw new HttpError(400, '"script" must be arabic or latin');

    const scriptRule =
      script === 'latin'
        ? 'Write the Darija in Latin letters (Arabizi / chat style, e.g. "kifach halek").'
        : 'Write the Darija in Arabic script.';
    const from = source === 'auto' ? 'Detect the source language.' : `Source language: ${source}.`;

    const translation = await this.llm.complete(SYSTEM_PROMPT, `${from}\n${scriptRule}\n\nText:\n${text}`);
    return { source, target: 'ary', script, translation };
  }

  router() {
    const r = Router();
    const handle = (getArgs) => async (req, res, next) => {
      try {
        const { text, source, script } = getArgs(req);
        res.json(await this.translate(text, source || 'auto', script || 'arabic'));
      } catch (e) {
        next(e);
      }
    };
    r.post('/', handle((req) => req.body ?? {}));
    r.get('/', handle((req) => req.query));
    return r;
  }
}

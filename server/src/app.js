import express from 'express';
import cors from 'cors';
import { basicAuth } from './auth.js';
import { TranslatorResource, HttpError } from './translatorResource.js';

export function createApp({ llm, users }) {
  const app = express();
  app.use(cors());                       // before auth so CORS preflight (OPTIONS) succeeds
  app.use(express.json({ limit: '50kb' }));

  app.get('/health', (_req, res) => res.json({ status: 'ok' })); // public

  app.use('/api/translate', basicAuth({ users }), new TranslatorResource(llm).router());

  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
    console.error(err);
    res.status(502).json({ error: 'LLM backend error', detail: err.message });
  });
  return app;
}

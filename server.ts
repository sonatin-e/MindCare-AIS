import 'dotenv/config';
import express from 'express';
import path from 'path';
import { createMoodEntry, deleteMoodEntry, readMoodEntries } from './server/moodStore.ts';
import { generateWellnessResponse } from './server/gemini.ts';
import type { ChatTurn, WellnessContextSnapshot } from './server/gemini.ts';

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

app.use((req, res, next) => {
  const allowedOrigin = process.env.ALLOWED_ORIGIN || '*';
  res.header('Access-Control-Allow-Origin', allowedOrigin);
  res.header('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    res.sendStatus(204);
    return;
  }
  next();
});

app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'mindcare-api',
    geminiConfigured: Boolean(
      process.env.GEMINI_API_KEY &&
        process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY' &&
        process.env.GEMINI_API_KEY.trim() !== ''
    ),
  });
});

app.get('/api/moods', async (_req, res) => {
  try {
    const entries = await readMoodEntries();
    res.json({ entries });
  } catch (error) {
    console.error('Failed to read mood entries:', error);
    res.status(500).json({ error: 'Unable to load mood records.' });
  }
});

app.post('/api/moods', async (req, res) => {
  try {
    const { mood, stressLevel, tags, journal } = req.body ?? {};
    const created = await createMoodEntry({
      mood,
      stressLevel,
      tags,
      journal,
    });
    res.status(201).json({ entry: created });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to save mood record.';
    res.status(400).json({ error: message });
  }
});

app.delete('/api/moods/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await deleteMoodEntry(id);
    if (!deleted) {
      res.status(404).json({ error: 'Mood entry not found.' });
      return;
    }
    res.json({ deleted: true, id });
  } catch (error) {
    console.error('Failed to delete mood entry:', error);
    res.status(500).json({ error: 'Unable to delete mood record.' });
  }
});

app.post('/api/chat', async (req, res) => {
  try {
    const { message, history, context } = req.body ?? {};
    if (typeof message !== 'string' || message.trim().length === 0) {
      res.status(400).json({ error: 'Please enter a message before sending.' });
      return;
    }

    const safeHistory: ChatTurn[] = Array.isArray(history) ? history : [];
    const safeContext: WellnessContextSnapshot | undefined =
      context && typeof context === 'object' ? context : undefined;

    const result = await generateWellnessResponse(message.trim(), safeHistory, safeContext);
    res.json(result);
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Unknown server error';
    console.error('Gemini chat error:', msg);

    if (msg === 'GEMINI_API_KEY_MISSING') {
      res.status(503).json({
        error:
          'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets (or .env locally) to enable AI Wellness Companion responses.',
      });
      return;
    }

    if (msg.includes('403') || msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID')) {
      res.status(502).json({
        error:
          'The Gemini API key was rejected. Please verify GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
      res.status(429).json({
        error:
          'The AI wellness service is receiving high traffic right now. Please wait a moment and try again.',
      });
      return;
    }

    res.status(500).json({
      error: 'Unable to reach the AI wellness companion right now. Please try again shortly.',
    });
  }
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MindCare server listening on http://localhost:${PORT}`);
  });
}

startServer();

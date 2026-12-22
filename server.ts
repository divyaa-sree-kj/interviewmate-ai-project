import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import {
  evaluateInterviewAnswer,
  generateInterviewQuestions,
  GeminiServiceError,
} from './server/gemini.ts';
import {
  validateEvaluateRequest,
  validateGenerateRequest,
} from './server/validation.ts';

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Lightweight per-IP sliding-window rate limiter to protect public API routes
const RATE_WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 30;
const rateBuckets = new Map<string, number[]>();

function rateLimiter(req: Request, res: Response, next: NextFunction): void {
  const ip =
    (typeof req.headers['x-forwarded-for'] === 'string'
      ? req.headers['x-forwarded-for'].split(',')[0].trim()
      : '') ||
    req.socket.remoteAddress ||
    'unknown';

  const now = Date.now();
  const timestamps = (rateBuckets.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);

  if (timestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    res.status(429).json({
      error: 'Too many requests in a short time. Please wait a minute and try again.',
      code: 'TOO_MANY_REQUESTS',
    });
    return;
  }

  timestamps.push(now);
  rateBuckets.set(ip, timestamps);

  if (rateBuckets.size > 500) {
    for (const [key, list] of rateBuckets.entries()) {
      const fresh = list.filter((t) => now - t < RATE_WINDOW_MS);
      if (fresh.length === 0) rateBuckets.delete(key);
      else rateBuckets.set(key, fresh);
    }
  }

  next();
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  // Basic security headers compatible with iframe preview and standalone browsers
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'InterviewMate AI',
      aiConfigured: Boolean(
        process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
      ),
    });
  });

  app.post('/api/interview/generate', rateLimiter, async (req: Request, res: Response) => {
    const validation = validateGenerateRequest(req.body);
    if (!validation.ok) {
      res.status(400).json({ error: validation.error, code: 'VALIDATION_ERROR' });
      return;
    }

    try {
      const questions = await generateInterviewQuestions(validation.data);
      res.json({ questions });
    } catch (error) {
      if (error instanceof GeminiServiceError) {
        res.status(error.statusCode).json({ error: error.message, code: error.code });
        return;
      }
      console.error('[generate] Unexpected server error:', error);
      res.status(500).json({
        error: 'An unexpected error occurred while generating questions. Please try again.',
        code: 'INTERNAL_ERROR',
      });
    }
  });

  app.post('/api/interview/evaluate', rateLimiter, async (req: Request, res: Response) => {
    const validation = validateEvaluateRequest(req.body);
    if (!validation.ok) {
      res.status(400).json({ error: validation.error, code: 'VALIDATION_ERROR' });
      return;
    }

    try {
      const evaluation = await evaluateInterviewAnswer(validation.data);
      res.json({ evaluation });
    } catch (error) {
      if (error instanceof GeminiServiceError) {
        res.status(error.statusCode).json({ error: error.message, code: error.code });
        return;
      }
      console.error('[evaluate] Unexpected server error:', error);
      res.status(500).json({
        error: 'An unexpected error occurred while evaluating your answer. Please try again.',
        code: 'INTERNAL_ERROR',
      });
    }
  });

  // Return JSON 404 for unknown API paths rather than HTML fallback
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.', code: 'NOT_FOUND' });
  });

  // Handle malformed JSON request bodies cleanly
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    const bodyErr = err as { type?: string; status?: number };
    if (bodyErr?.type === 'entity.parse.failed') {
      res.status(400).json({ error: 'Malformed JSON request body.', code: 'BAD_JSON' });
      return;
    }
    if (bodyErr?.type === 'entity.too.large') {
      res.status(413).json({ error: 'Request payload is too large.', code: 'PAYLOAD_TOO_LARGE' });
      return;
    }
    next(err);
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    const indexHtmlPath = path.resolve(distDir, 'index.html');

    if (!fs.existsSync(indexHtmlPath)) {
      console.error(`Missing production build at ${indexHtmlPath}. Run "npm run build" first.`);
      process.exit(1);
    }

    app.use(
      express.static(distDir, {
        index: false,
        maxAge: '1h',
      })
    );

    // SPA fallback so direct browser navigation & page refreshes always resolve cleanly
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(indexHtmlPath);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `InterviewMate AI server listening on http://0.0.0.0:${PORT} (${isProduction ? 'production' : 'development'})`
    );
  });
}

startServer().catch((err) => {
  console.error('Failed to start InterviewMate AI server:', err);
  process.exit(1);
});

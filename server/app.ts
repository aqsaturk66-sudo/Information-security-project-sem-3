/**
 * PhishShield Shared Express API Application
 * Used by both the local/container server (server.ts) and the Vercel Serverless Function (api/index.js).
 */

import express, { type Request, type Response, type NextFunction } from 'express';
import cors from 'cors';
import { dbStorageMode, initializeSeedData } from './db.ts';
import { authRouter } from './routes/authRoutes.ts';
import { analyzeRouter } from './routes/analyzeRoutes.ts';
import { scanRouter } from './routes/scanRoutes.ts';

// Initialize database tables and initial demo seeds once on module load
try {
  initializeSeedData();
} catch (err) {
  console.error('[PhishShield] Failed to initialize seed data:', err);
}

export function createApiApp() {
  const app = express();

  // Trust reverse proxy headers (Vercel, Cloud Run, Nginx) for accurate client IP
  app.set('trust proxy', 1);

  // Security Headers Middleware
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Request body parser with payload size restriction (prevents body overflow DoS)
  app.use(express.json({ limit: '256kb' }));
  app.use(express.urlencoded({ extended: true, limit: '256kb' }));

  // Trusted-Origin CORS configuration (allows same-origin, localhost, AI Studio, and Vercel deployments)
  const configuredOrigins = new Set<string>(
    [
      process.env.APP_URL,
      process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
      process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : undefined
    ].filter((v): v is string => Boolean(v))
  );

  app.use((req: Request, res: Response, next: NextFunction) => {
    const requestHost = req.get('x-forwarded-host') || req.get('host');
    const corsMiddleware = cors({
      origin(origin, callback) {
        if (!origin) {
          callback(null, true);
          return;
        }
        try {
          const parsed = new URL(origin);
          const isLocal =
            parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
          const matchesHost = Boolean(requestHost && parsed.host === requestHost);
          const isConfigured = configuredOrigins.has(origin);
          if (isLocal || matchesHost || isConfigured) {
            callback(null, true);
            return;
          }
        } catch {
          // Malformed origin header rejected below
        }
        callback(null, false);
      },
      credentials: true
    });
    corsMiddleware(req, res, next);
  });

  // In-Memory Sliding-Window Rate Limiter for API endpoints
  const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
  const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
  const MAX_REQUESTS_PER_WINDOW = 120; // 120 requests per minute

  function rateLimiter(req: Request, res: Response, next: NextFunction): void {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const clientData = rateLimitMap.get(ip);

    if (!clientData || now > clientData.resetTime) {
      rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
      next();
    } else if (clientData.count < MAX_REQUESTS_PER_WINDOW) {
      clientData.count++;
      next();
    } else {
      res.status(429).json({
        error: 'Rate limit exceeded. Too many requests from your network. Please wait a moment.',
        retryAfterSeconds: Math.ceil((clientData.resetTime - now) / 1000)
      });
    }
  }

  // Periodically prune stale entries; unref() prevents keeping serverless runtimes alive
  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [ip, data] of rateLimitMap.entries()) {
      if (now > data.resetTime) {
        rateLimitMap.delete(ip);
      }
    }
  }, 5 * 60 * 1000);
  if (typeof cleanupTimer.unref === 'function') {
    cleanupTimer.unref();
  }

  // Apply rate limiter to all /api routes
  app.use('/api', rateLimiter);

  // Health Check Endpoint
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ONLINE',
      service: 'PhishShield Cyber Threat Engine',
      engineVersion: '2.4.0-enterprise',
      runtime: process.env.VERCEL ? 'Vercel Serverless (Node 22)' : 'Node.js Express',
      database: dbStorageMode,
      timestamp: new Date().toISOString()
    });
  });

  // Mount Core REST Endpoints
  app.use('/api/auth', authRouter);
  app.use('/api/analyze', analyzeRouter);
  app.use('/api', scanRouter);

  // Structured JSON 404 for unknown API paths
  app.use('/api', (req: Request, res: Response) => {
    res.status(404).json({
      error: `API endpoint not found: ${req.method} ${req.originalUrl}`,
      code: 'API_NOT_FOUND'
    });
  });

  // Global Error Handler for API routes
  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Unhandled server error:', err);
    res.status(500).json({
      error: 'Internal cybersecurity engine error.',
      code: 'INTERNAL_ERROR'
    });
  });

  return app;
}

const app = createApiApp();
export default app;

/**
 * PhishShield Full-Stack Application Server
 * Express REST API backend integrated with Vite middlewares on Port 3000.
 */

import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import app from './server/app.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = parseInt(process.env.PORT || '3000', 10);
const isProduction =
  process.env.NODE_ENV === 'production' ||
  (!process.env.NODE_ENV && fs.existsSync(path.resolve(__dirname, 'dist/index.html')));

async function startServer() {
  if (!isProduction) {
    // Development mode: dynamically import Vite dev server
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    // Production mode: serve built assets from dist
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.resolve(distPath, 'index.html'));
      });
    } else {
      console.warn('Production build folder dist/ not found. Run "npm run build" first.');
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[PhishShield] Enterprise Security Engine active on port ${PORT}`);
    console.log(`[PhishShield] Environment: ${isProduction ? 'PRODUCTION' : 'DEVELOPMENT'}`);
  });
}

startServer().catch(err => {
  console.error('Fatal server startup failure:', err);
  process.exit(1);
});

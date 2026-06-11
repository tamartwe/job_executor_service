import path from 'path';
import { fileURLToPath } from 'url';
import express, { type NextFunction, type Request, type Response } from 'express';
import { type JobStore } from './dal/job.store.js';
import { type JobRegistry, createJobRegistry } from './jobs/registry.js';
import { demoJobHandler } from './jobs/demo.job.js';
import { createJobStore } from './dal/job.store.js';
import { createJobService } from './services/job.service.js';
import { createExecutorService } from './services/executor.service.js';
import { createJobController } from './controllers/job.controller.js';
import { createJobRouter } from './routes/job.routes.js';
import { AppError } from './lib/errors.js';
import { logger } from './lib/logger.js';

export interface AppDeps {
  jobStore?: JobStore;
  registry?: JobRegistry;
}

function createDefaultRegistry(): JobRegistry {
  const registry = createJobRegistry();
  registry.register('demo', demoJobHandler);
  return registry;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message, details: err.details ?? undefined });
    return;
  }
  logger.error({ err }, 'Unhandled error');
  res.status(500).json({ error: 'Internal server error' });
}

export function createApp(deps: AppDeps = {}) {
  const jobStore = deps.jobStore ?? createJobStore();
  const registry = deps.registry ?? createDefaultRegistry();

  const jobSvc = createJobService(jobStore, registry);
  const execSvc = createExecutorService(jobStore, registry);
  const jobCtrl = createJobController(jobSvc);

  const app = express();
  app.use(express.json());
  const publicDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
  app.use(express.static(publicDir));

  app.use('/jobs', createJobRouter(jobCtrl));

  app.use(errorHandler);

  return { app, execSvc };
}

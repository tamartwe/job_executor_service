import { type JobStore } from '../dal/job.store.js';
import { type JobRegistry } from '../jobs/registry.js';
import { logger } from '../lib/logger.js';

const MAX_CONCURRENT = 3;
const POLL_INTERVAL_MS = 2000;

export function createExecutorService(store: JobStore, registry: JobRegistry) {
  let activeCount = 0;
  let intervalHandle: ReturnType<typeof setInterval> | null = null;

  async function runJob(jobId: string, type: string, params: unknown): Promise<void> {
    const handler = registry.get(type);
    if (!handler) {
      logger.error({ jobId, type }, 'No handler found for job type — marking as failed');
      store.updateStatus(jobId, 'failed', `No handler registered for type "${type}"`);
      return;
    }

    store.updateStatus(jobId, 'running');
    logger.info({ jobId, type }, 'Job started');

    try {
      await handler.execute(params);
      store.updateStatus(jobId, 'success');
      logger.info({ jobId, type }, 'Job succeeded');
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      store.updateStatus(jobId, 'failed', message);
      logger.warn({ jobId, type, error: message }, 'Job failed');
    } finally {
      activeCount -= 1;
    }
  }

  function tick(): void {
    const slots = MAX_CONCURRENT - activeCount;
    if (slots <= 0) return;

    const pending = store.findPending(slots);
    for (const job of pending) {
      activeCount += 1;
      runJob(job.id, job.type, job.params).catch((err) => {
        logger.error({ err, jobId: job.id }, 'Unexpected error in runJob');
        activeCount -= 1;
      });
    }
  }

  return {
    start(): void {
      if (intervalHandle) return;
      intervalHandle = setInterval(tick, POLL_INTERVAL_MS);
      logger.info({ pollIntervalMs: POLL_INTERVAL_MS, maxConcurrent: MAX_CONCURRENT }, 'Executor started');
    },

    stop(): void {
      if (intervalHandle) {
        clearInterval(intervalHandle);
        intervalHandle = null;
        logger.info('Executor stopped');
      }
    },
  };
}

export type ExecutorService = ReturnType<typeof createExecutorService>;

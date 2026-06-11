import { v4 as uuidv4 } from 'uuid';
import { type JobStore } from '../dal/job.store.js';
import { type JobRegistry } from '../jobs/registry.js';
import { ConflictError, NotFoundError, ValidationError } from '../lib/errors.js';
import { type Job, type PaginatedResult } from '../types/index.js';

export function createJobService(store: JobStore, registry: JobRegistry) {
  return {
    create(type: string, rawParams: Record<string, unknown>): Job {
      const handler = registry.get(type);
      if (!handler) {
        throw new ValidationError(`Unknown job type: "${type}". Known types: ${registry.types().join(', ')}`);
      }

      let params: unknown;
      try {
        params = handler.parseParams(rawParams);
      } catch (err) {
        throw new ValidationError('Invalid job params', err);
      }

      const now = new Date();
      const job: Job = {
        id: uuidv4(),
        type,
        params: params as Record<string, unknown>,
        status: 'pending',
        createdAt: now,
        updatedAt: now,
      };

      store.save(job);
      return job;
    },

    list(page: number, limit: number): PaginatedResult<Job> {
      return store.findPaginated(page, limit);
    },

    retry(id: string): Job {
      const job = store.findById(id);
      if (!job) throw new NotFoundError(`Job "${id}" not found`);
      if (job.status !== 'failed') {
        throw new ConflictError(`Job "${id}" cannot be retried — current status is "${job.status}"`);
      }
      store.updateStatus(id, 'pending');
      return store.findById(id) as Job;
    },
  };
}

export type JobService = ReturnType<typeof createJobService>;

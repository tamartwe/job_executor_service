import { type Job, type JobStatus, type PaginatedResult } from '../types/index.js';

export interface JobStore {
  save(job: Job): void;
  findById(id: string): Job | undefined;
  /**
   * Returns up to `limit` jobs with status 'pending', ordered by createdAt ascending.
   * Used exclusively by the executor — not exposed via the API.
   */
  findPending(limit: number): Job[];
  findPaginated(page: number, limit: number): PaginatedResult<Job>;
  updateStatus(id: string, status: JobStatus, error?: string): void;
}

export function createJobStore(): JobStore {
  const store = new Map<string, Job>();

  return {
    save(job) {
      store.set(job.id, job);
    },

    findById(id) {
      return store.get(id);
    },

    findPending(limit) {
      const result: Job[] = [];
      for (const job of store.values()) {
        if (job.status === 'pending') {
          result.push(job);
          if (result.length >= limit) break;
        }
      }
      return result.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    },

    findPaginated(page, limit) {
      const all = Array.from(store.values()).sort(
        (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
      );
      const total = all.length;
      if (total === 0) return { data: [], total: 0, totalPages: 0, page, limit };
      const start = (page - 1) * limit;
      return {
        data: all.slice(start, start + limit),
        total,
        totalPages: Math.ceil(total / limit),
        page,
        limit,
      };
    },

    updateStatus(id, status, error) {
      const job = store.get(id);
      if (!job) return;
      store.set(id, {
        ...job,
        status,
        error: error ?? job.error,
        updatedAt: new Date(),
      });
    },
  };
}

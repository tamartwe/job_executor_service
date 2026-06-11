export type JobStatus = 'pending' | 'running' | 'success' | 'failed';

export interface Job {
  id: string;
  type: string;
  params: Record<string, unknown>;
  status: JobStatus;
  createdAt: Date;
  updatedAt: Date;
  error?: string;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  totalPages: number;
  page: number;
  limit: number;
}

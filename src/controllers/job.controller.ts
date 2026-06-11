import { type NextFunction, type Request, type Response } from 'express';
import { paginationSchema } from '../schemas/pagination.schema.js';
import { createJobSchema } from '../schemas/job.schema.js';
import { type JobService } from '../services/job.service.js';
import { ValidationError } from '../lib/errors.js';

export function createJobController(svc: JobService) {
  return {
    list(req: Request, res: Response, next: NextFunction): void {
      try {
        const parsed = paginationSchema.safeParse(req.query);
        if (!parsed.success) {
          next(new ValidationError('Invalid pagination params', parsed.error.flatten()));
          return;
        }
        const { page, limit } = parsed.data;
        const result = svc.list(page, limit);
        res.status(200).json(result);
      } catch (err) {
        next(err);
      }
    },

    create(req: Request, res: Response, next: NextFunction): void {
      try {
        const parsed = createJobSchema.safeParse(req.body);
        if (!parsed.success) {
          next(new ValidationError('Invalid request body', parsed.error.flatten()));
          return;
        }
        const { type, params } = parsed.data;
        const job = svc.create(type, params);
        res.status(201).json(job);
      } catch (err) {
        next(err);
      }
    },

    retry(req: Request, res: Response, next: NextFunction): void {
      try {
        const id = String(req.params['id']);
        const job = svc.retry(id);
        res.status(200).json(job);
      } catch (err) {
        next(err);
      }
    },
  };
}

export type JobController = ReturnType<typeof createJobController>;

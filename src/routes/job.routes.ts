import { Router } from 'express';
import { type JobController } from '../controllers/job.controller.js';

export function createJobRouter(controller: JobController): Router {
  const router = Router();
  router.get('/', controller.list);
  router.post('/', controller.create);
  router.post('/:id/retry', controller.retry);
  return router;
}

import { z } from 'zod';

export const createJobSchema = z.object({
  type: z.string().min(1),
  params: z.record(z.string(), z.unknown()).default({}),
});

export type CreateJobInput = z.infer<typeof createJobSchema>;

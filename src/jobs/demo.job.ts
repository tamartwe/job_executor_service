import { z } from 'zod';
import { type JobHandler } from './registry.js';

const demoParamsSchema = z.object({
  timeout: z.number().int().min(0).max(30000),
  failureProbability: z.number().min(0).max(0.3),
});

export type DemoJobParams = z.infer<typeof demoParamsSchema>;

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export const demoJobHandler: JobHandler = {
  parseParams(raw: unknown): DemoJobParams {
    return demoParamsSchema.parse(raw);
  },

  async execute(params: unknown): Promise<void> {
    const { timeout, failureProbability } = demoParamsSchema.parse(params);
    await sleep(timeout);
    if (Math.random() < failureProbability) {
      throw new Error(`Demo job failed (probability ${failureProbability})`);
    }
  },
};

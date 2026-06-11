export interface JobHandler {
  /**
   * Validate and parse raw params. Throws if invalid (e.g. Zod parse).
   */
  parseParams(raw: unknown): unknown;
  /**
   * Execute the job. Throw to signal failure.
   */
  execute(params: unknown): Promise<void>;
}

export interface JobRegistry {
  register(type: string, handler: JobHandler): void;
  get(type: string): JobHandler | undefined;
  has(type: string): boolean;
  types(): string[];
}

export function createJobRegistry(): JobRegistry {
  const handlers = new Map<string, JobHandler>();

  return {
    register(type, handler) {
      handlers.set(type, handler);
    },
    get(type) {
      return handlers.get(type);
    },
    has(type) {
      return handlers.has(type);
    },
    types() {
      return Array.from(handlers.keys());
    },
  };
}

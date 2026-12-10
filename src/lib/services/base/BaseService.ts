import { logger } from "@/lib/logger";

export abstract class BaseService {
  protected readonly name: string;

  constructor(name: string) {
    this.name = name;
  }

  protected logInfo(message: string, context?: Record<string, unknown>) {
    logger.info(`[${this.name}] ${message}`, context);
  }

  protected logWarn(message: string, context?: Record<string, unknown>) {
    logger.warn(`[${this.name}] ${message}`, context);
  }

  protected logError(message: string, context?: Record<string, unknown>) {
    logger.error(`[${this.name}] ${message}`, context);
  }
}

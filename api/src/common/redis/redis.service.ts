import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  readonly client: Redis | null = null;
  readonly enabled: boolean = false;

  constructor() {
    const url = process.env.REDIS_URL;
    if (url) {
      try {
        this.client = new Redis(url, {
          lazyConnect: true,
          maxRetriesPerRequest: 3,
        });
        this.client.on('error', (err) =>
          this.logger.warn('Redis connection error', err.message),
        );
        this.enabled = true;
      } catch {
        this.logger.warn('Failed to create Redis client, running without Redis');
      }
    } else {
      this.logger.log('REDIS_URL not set, running without Redis');
    }
  }

  async onModuleDestroy(): Promise<void> {
    if (this.client) {
      await this.client.quit();
    }
  }
}


import { Injectable } from '@nestjs/common';
import { RedisService } from './redis.service';

interface ThrottlerStorageRecord {
  totalHits: number;
  timeToExpire: number;
}

@Injectable()
export class RedisThrottlerStorage {
  private readonly memoryStore = new Map<
    string,
    { totalHits: number; expiresAt: number }
  >();

  constructor(private readonly redisService: RedisService) {}

  async increment(key: string, ttl: number): Promise<ThrottlerStorageRecord> {
    if (this.redisService.enabled && this.redisService.client) {
      const redis = this.redisService.client;
      const totalHits = await redis.incr(key);
      if (totalHits === 1) {
        await redis.pexpire(key, ttl);
      }
      const pttl = await redis.pttl(key);
      return { totalHits, timeToExpire: Math.max(1, Math.ceil(pttl / 1000)) };
    }

    const now = Date.now();
    const record = this.memoryStore.get(key);
    if (!record || now >= record.expiresAt) {
      this.memoryStore.set(key, { totalHits: 1, expiresAt: now + ttl });
      return { totalHits: 1, timeToExpire: Math.ceil(ttl / 1000) };
    }
    record.totalHits++;
    return {
      totalHits: record.totalHits,
      timeToExpire: Math.max(1, Math.ceil((record.expiresAt - now) / 1000)),
    };
  }
}


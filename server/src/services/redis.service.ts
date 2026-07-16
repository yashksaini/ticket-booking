import { redisClient } from "../config/redis";

export class RedisService {
  static async get<T>(key: string): Promise<T | null> {
    const data = await redisClient.get(key);
    if (!data) return null;
    return JSON.parse(data) as T;
  }
  static async set(
    key: string,
    value: unknown,
    ttlSeconds?: number,
  ): Promise<void> {
    const serializedValue = JSON.stringify(value);

    if (ttlSeconds) {
      await redisClient.set(key, serializedValue, {
        EX: ttlSeconds,
      });
    } else {
      await redisClient.set(key, serializedValue);
    }
  }
  static async delete(key: string): Promise<void> {
    await redisClient.del(key);
  }

  static async exists(key: string): Promise<boolean> {
    const exists = await redisClient.exists(key);
    return exists === 1;
  }

  static async ttl(key: string): Promise<number> {
    return redisClient.ttl(key);
  }
}

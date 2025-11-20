import Redis from 'ioredis';

class CacheService {
  private client: Redis | null = null;
  private enabled: boolean = true;

  constructor() {
    try {
      const redisHost = process.env.REDIS_HOST || 'redis-cache';
      const redisPort = parseInt(process.env.REDIS_PORT || '6379');

      this.client = new Redis({
        host: redisHost,
        port: redisPort,
        retryStrategy: (times) => {
          const delay = Math.min(times * 50, 2000);
          return delay;
        },
        maxRetriesPerRequest: 3
      });

      this.client.on('connect', () => {
        console.log('✅ Redis Cache connected!');
      });

      this.client.on('error', (err) => {
        console.error('❌ Redis Cache error:', err.message);
        this.enabled = false;
      });
    } catch (error) {
      console.error('❌ Redis Cache initialization failed:', error);
      this.enabled = false;
    }
  }

  async get<T>(key: string): Promise<T | null> {
    if (!this.enabled || !this.client) return null;

    try {
      const data = await this.client.get(key);
      if (!data) return null;
      return JSON.parse(data) as T;
    } catch (error) {
      console.error('Cache GET error:', error);
      return null;
    }
  }

  async set(key: string, value: any, ttlSeconds: number = 60): Promise<void> {
    if (!this.enabled || !this.client) return;

    try {
      await this.client.setex(key, ttlSeconds, JSON.stringify(value));
    } catch (error) {
      console.error('Cache SET error:', error);
    }
  }

  async del(key: string): Promise<void> {
    if (!this.enabled || !this.client) return;

    try {
      await this.client.del(key);
    } catch (error) {
      console.error('Cache DEL error:', error);
    }
  }

  async clear(): Promise<void> {
    if (!this.enabled || !this.client) return;

    try {
      await this.client.flushall();
      console.log('✅ Cache cleared!');
    } catch (error) {
      console.error('Cache CLEAR error:', error);
    }
  }

  async getStats(): Promise<any> {
    if (!this.enabled || !this.client) {
      return { enabled: false };
    }

    try {
      const info = await this.client.info('stats');
      const keyspace = await this.client.info('keyspace');
      return {
        enabled: true,
        info,
        keyspace
      };
    } catch (error) {
      return { enabled: false, error: error };
    }
  }
}

export const cacheService = new CacheService();

import { Property, PropertyId, SearchParams } from "../types";
import {createClient} from 'redis';
import redis from '../config/redis';

const client = createClient();
client.on('error', err=>console.warn('Redis error', err));
client.connect().catch(console.error);

export async function searchInRedis(params: SearchParams): Promise<Property[]> {
    try {
    const key = buildCacheKey(params);
    const cached = await redis.get(key);
    if (!cached) return [];

    const items = JSON.parse(cached) as unknown[];
    return items.map(item => {
      const p = item as any;
      return {
        id: p.id as PropertyId,
        title: p.title,
        price: p.price,
        area: p.area,
        district: p.district,
        type: p.type,
        updatedAt: new Date(p.updatedAt),
        _source: { source: 'redis', fetchedAt: new Date() }
      };
    });
  } catch (err) {
    console.warn('Redis search failed:', err);
    return [];
  }
}

function buildCacheKey(params: SearchParams): string {
  return `search:${JSON.stringify(params)}`;
}

export async function getCachedSearch(params: SearchParams): Promise<Property[] | null> {
  const key = buildCacheKey(params);
  const data = await redis.get(key);
  return data ? JSON.parse(data) : null;
}

export async function setCachedSearch(params: SearchParams, results: Property[]): Promise<void> {
  const key = buildCacheKey(params);
  await redis.setex(key, 3600, JSON.stringify(results)); 
}
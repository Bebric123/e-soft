import { Pool } from 'pg';
import { Property, PropertyId } from '../types';
import { DataBaseError } from '../error';

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  database: process.env.DB_NAME || 'realty_db',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
});

async function _findByIdsBatch(ids: PropertyId[]): Promise<Property[]> {
  const plainIds = ids.map(id => String(id));
  const res = await pool.query(
    `SELECT id, title, price, area, district, type, updated_at FROM properties WHERE id = ANY($1)`,
    [plainIds]
  );
  return res.rows.map(row => ({
    id: row.id as PropertyId,
    title: row.title,
    price: Number(row.price),
    area: Number(row.area),
    district: row.district,
    type: row.type,
    updatedAt: new Date(row.updated_at),
    _source: { source: 'postgres', fetchedAt: new Date() }
  }));
}

async function _findByIdWithRetry(id: PropertyId, retries = 3): Promise<Property | null> {
  let delay = 100;
  for (let i = 0; i <= retries; i++) {
    try {
      const res = await pool.query(
        `SELECT id, title, price, area, district, type, updated_at FROM properties WHERE id = $1`,
        [String(id)]
      );
      if (res.rows.length === 0) return null;
      const row = res.rows[0];
      return {
        id: row.id as PropertyId,
        title: row.title,
        price: Number(row.price),
        area: Number(row.area),
        district: row.district,
        type: row.type,
        updatedAt: new Date(row.updated_at),
        _source: { source: 'postgres', fetchedAt: new Date() }
      };
    } catch (err) {
      if (i === retries) throw new DataBaseError('DB error after retries', err);
      await new Promise(r => setTimeout(r, delay));
      delay *= 2;
    }
  }
  return null;
}

export async function findByIds(ids: PropertyId[], timeoutMs = 5000): Promise<Property[]> {
  if (ids.length === 0) return [];
  if (ids.length > 50) throw new Error('Max 50 IDs allowed');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const batchPromise = _findByIdsBatch(ids);
    const result = await Promise.race([
      batchPromise,
      new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('Batch timeout')), timeoutMs - 100);
      })
    ]);
    return result;
  } catch (err) {
    const batchErr = err instanceof Error ? err : new Error('Unknown error during batch load');
    console.warn('Batch load failed, falling back to individual requests:', batchErr.message);

    const promises = ids.map(id =>
      Promise.race([
        _findByIdWithRetry(id, 2),
        new Promise<null>(resolve => {
          const timer = setTimeout(() => {
            console.warn(`Timeout for property ${id}`);
            resolve(null);
          }, timeoutMs / ids.length); 
        })
      ])
    );

    const results = await Promise.allSettled(promises);
    clearTimeout(timeout);

    const found: Property[] = [];
    for (const result of results) {
      if (result.status === 'fulfilled' && result.value !== null) {
        found.push(result.value);
      }
    }
    return found;
  } finally {
    clearTimeout(timeout);
  }
}
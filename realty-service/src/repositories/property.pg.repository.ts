import { Property,PropertyId, SearchParams } from '../types'
import pool from '../config/bd'

export async function searchInPostgres(params: SearchParams): Promise<Property[]> {
  const { district, minPrice, maxPrice, type, page = 1, limit = 20 } = params;
  const offset = (page - 1) * limit;

  let query = 'SELECT id, title, price, area, district, type, updated_at FROM properties WHERE 1=1';
  const values: any[] = [];
  let index = 1;

  if (district) {
    query += ` AND district ILIKE $${index++}`;
    values.push(`%${district}%`);
  }
  if (minPrice !== undefined) {
    query += ` AND price >= $${index++}`;
    values.push(minPrice);
  }
  if (maxPrice !== undefined) {
    query += ` AND price <= $${index++}`;
    values.push(maxPrice);
  }
  if (type) {
    query += ` AND type = $${index++}`;
    values.push(type);
  }

  query += ` ORDER BY updated_at DESC LIMIT $${index++} OFFSET $${index++}`;
  values.push(limit, offset);

  const res = await pool.query(query, values);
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
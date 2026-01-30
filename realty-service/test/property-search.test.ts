import { searchProperties } from '../src/services/property-search.service';
import { SearchParams } from '../src/types';

jest.mock('../src/repositories/property.pg.repository');
jest.mock('../src/repositories/property.redis.repository');
jest.mock('../src/repositories/property.es.repository');

import { searchInPostgres } from '../src/repositories/property.pg.repository';
import { searchInRedis } from '../src/repositories/property.redis.repository';
import { searchInElasticsearch } from '../src/repositories/property.es.repository';

describe('Multi-source Search (3.3)', () => {
  const params: SearchParams = { page: 1, limit: 10, district: 'Советский' };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('объединение без дубликатов, приоритет по свежести', async () => {
    const now = new Date();
    const old = new Date(now.getTime() - 86400000); // вчера

    (searchInPostgres as jest.Mock).mockResolvedValue([
      { id: 'prop-1', title: 'PG', price: 100, area: 50, district: 'Советский', type: 'apartment', updatedAt: old, _source: { source: 'postgres', fetchedAt: now } }
    ]);
    (searchInElasticsearch as jest.Mock).mockResolvedValue([
      { id: 'prop-1', title: 'ES', price: 100, area: 50, district: 'Советский', type: 'apartment', updatedAt: now, _source: { source: 'elasticsearch', fetchedAt: now } }
    ]);
    (searchInRedis as jest.Mock).mockResolvedValue([]);

    const results = await searchProperties(params);
    expect(results).toHaveLength(1);
    expect(results[0].title).toBe('ES');
  });

  test('один источник недоступен → деградация', async () => {
    (searchInPostgres as jest.Mock).mockResolvedValue([
      { id: 'prop-1', title: 'PG', price: 100, area: 50, district: 'Советский', type: 'apartment', updatedAt: new Date(), _source: { source: 'postgres', fetchedAt: new Date() } }
    ]);
    (searchInElasticsearch as jest.Mock).mockRejectedValue(new Error('ES down'));
    (searchInRedis as jest.Mock).mockResolvedValue([]);

    const results = await searchProperties(params);
    expect(results).toHaveLength(1);
    expect(results[0].title).toBe('PG');
  });
});
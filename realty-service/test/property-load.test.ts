import { PropertyService } from '../src/services/property.service';
import { PropertyId } from '../src/types';
import { DataBaseError } from '../src/error';

jest.mock('../src/repositories/property.repository', () => ({
  findByIds: jest.fn(),
}));

import { findByIds } from '../src/repositories/property.repository';

describe('Property Load by ID (3.1)', () => {
  let service: PropertyService;

  beforeEach(() => {
    (findByIds as jest.Mock).mockClear();
  });

  test('все ID найдены → возвращаются все объекты', async () => {
    const mockProps = [
      { id: 'prop-1' as PropertyId, title: 'A', price: 100, area: 50, district: 'X', type: 'apartment', updatedAt: new Date(), _source: { source: 'postgres', fetchedAt: new Date() } },
      { id: 'prop-2' as PropertyId, title: 'B', price: 200, area: 60, district: 'Y', type: 'house', updatedAt: new Date(), _source: { source: 'postgres', fetchedAt: new Date() } },
    ];
    (findByIds as jest.Mock).mockResolvedValue(mockProps);

    const service = new PropertyService();
    const result = await service.loadPropertiesByIds(['prop-1', 'prop-2'] as PropertyId[]);

    expect(result).toHaveLength(2);
    expect(result[0].id).toBe('prop-1');
  });

  test('часть ID не найдены → возвращаются только найденные', async () => {
    const mockProps = [
      { id: 'prop-1' as PropertyId, title: 'A', price: 100, area: 50, district: 'X', type: 'apartment', updatedAt: new Date(), _source: { source: 'postgres', fetchedAt: new Date() } },
    ];
    (findByIds as jest.Mock).mockResolvedValue(mockProps);

    const service = new PropertyService();
    const result = await service.loadPropertiesByIds(['prop-1', 'prop-missing'] as PropertyId[]);

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('prop-1');
  });

  test('ошибка БД → пробрасывается ошибка', async () => {
    (findByIds as jest.Mock).mockRejectedValue(
      new DataBaseError('DB connection failed')
    );

    const service = new PropertyService();
    await expect(service.loadPropertiesByIds(['prop-1'] as PropertyId[]))
      .rejects.toThrow('DB connection failed');
  });
});
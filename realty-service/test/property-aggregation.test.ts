import { loadPropertyDetails } from '../src/aggregators/property-details.aggregator';
import { PropertyService } from '../src/services/property.service';

jest.mock('../src/services/property.service');
jest.mock('../src/services/agent-rating.service');
jest.mock('../src/services/photo.service');
jest.mock('../src/services/tax.service');

import { fetchAgentRating } from '../src/services/agent-rating.service';
import { fetchPhotos } from '../src/services/photo.service';
import { fetchTaxInfo } from '../src/services/tax.service';

describe('Property Aggregation (3.2)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('все источники успешны → полный результат', async () => {
    const mockProperty = { id: 'prop-1', title: 'A', price: 100, area: 50, district: 'X', type: 'apartment', updatedAt: new Date() };
    const mockService = { loadPropertiesByIds: jest.fn().mockResolvedValue([mockProperty]) } as unknown as PropertyService;

    (fetchTaxInfo as jest.Mock).mockResolvedValue({ annualTax: 1000, taxRate: 0.01, lastUpdated: new Date() });
    (fetchAgentRating as jest.Mock).mockResolvedValue({ agentId: 'a1', rating: 4.5, reviewCount: 10 });
    (fetchPhotos as jest.Mock).mockResolvedValue([{ id: 'p1', url: 'url1.jpg' }]);

    const result = await loadPropertyDetails('prop-1' as any, mockService);

    expect(result.property).toBeDefined();
    expect(result.taxInfo).toBeDefined();
    expect(result.agentRating).not.toBeNull();
    expect(result.photos).toHaveLength(1);
  });

  test('ошибка в некритичных источниках → дефолты', async () => {
    const mockProperty = { id: 'prop-1', title: 'A', price: 100, area: 50, district: 'X', type: 'apartment', updatedAt: new Date() };
    const mockService = { loadPropertiesByIds: jest.fn().mockResolvedValue([mockProperty]) } as unknown as PropertyService;

    (fetchTaxInfo as jest.Mock).mockResolvedValue({ annualTax: 1000, taxRate: 0.01, lastUpdated: new Date() });
    (fetchAgentRating as jest.Mock).mockRejectedValue(new Error('Rating service down'));
    (fetchPhotos as jest.Mock).mockRejectedValue(new Error('Photo service down'));

    const result = await loadPropertyDetails('prop-1' as any, mockService);

    expect(result.agentRating).toBeNull();
    expect(result.photos).toEqual([]);
  });

  test('ошибка в критичном источнике (налоги) → ошибка', async () => {
    const mockProperty = { id: 'prop-1', title: 'A', price: 100, area: 50, district: 'X', type: 'apartment', updatedAt: new Date() };
    const mockService = { loadPropertiesByIds: jest.fn().mockResolvedValue([mockProperty]) } as unknown as PropertyService;

    (fetchTaxInfo as jest.Mock).mockRejectedValue(new Error('Tax registry unavailable'));

    await expect(loadPropertyDetails('prop-1' as any, mockService))
      .rejects.toThrow('Critical data error');
  });
});
import express, { Request, Response } from 'express';
import { PropertyId, SearchParams, PropertyType } from './types';
import { searchProperties } from './services/property-search.service';
import { loadPropertyDetails } from './aggregators/property-details.aggregator';
import { PropertyService } from './services/property.service';
import { logger } from './utils/logger';
import dotenv from 'dotenv';


dotenv.config();

const app = express();
const propertyService = new PropertyService();

function parseSearchParams(query: any): SearchParams | null {
  const { district, minPrice, maxPrice, type, page = '1', limit = '20' } = query;

  const parsedPage = parseInt(page as string, 10);
  const parsedLimit = parseInt(limit as string, 10);

  if (isNaN(parsedPage) || parsedPage < 1) return null;
  if (isNaN(parsedLimit) || parsedLimit < 1 || parsedLimit > 100) return null;

  const params: SearchParams = {
    page: parsedPage,
    limit: parsedLimit,
  };

  if (district != null && district !== '') {
    params.district = String(district);
  }

  if (minPrice != null && minPrice !== '') {
    const num = Number(minPrice);
    if (!isNaN(num) && num >= 0) params.minPrice = num;
  }

  if (maxPrice != null && maxPrice !== '') {
    const num = Number(maxPrice);
    if (!isNaN(num) && num >= 0) params.maxPrice = num;
  }

  if (type != null && type !== '') {
    const validTypes: PropertyType[] = ['apartment', 'house', 'commercial'];
    if (validTypes.includes(type as PropertyType)) {
      params.type = type as PropertyType;
    }
  }

  return params;
}

app.get('/api/properties', async (req: Request, res: Response) => {
  const params = parseSearchParams(req.query);
  if (!params) {
    return res.status(400).json({ error: 'Invalid query parameters' });
  }

  try {
    const results = await searchProperties(params);
    logger.info(`Search completed: ${results.length} results for ${JSON.stringify(params)}`);
    res.json({ results, total: results.length });
  } catch (err) {
    logger.error('Search failed', err);
    res.status(500).json({ error: 'Search error' });
  }
});

app.get('/api/properties/:id', async (req: Request, res: Response) => {
  const rawId = req.params.id;
  const id = rawId as PropertyId;

  try {
    const details = await loadPropertyDetails(id, propertyService);
    res.json(details);
  } catch (err) {
    if (err instanceof Error && err.name.includes('CriticalDataError')) {
      logger.error('Critical data missing', err);
      return res.status(404).json({ error: 'Property not found or critical data unavailable' });
    }
    logger.error('Failed to load property details', err);
    res.status(500).json({ error: 'Internal error' });
  }
});

const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
app.listen(PORT, () => {
  logger.info(`Server running on http://localhost:${PORT}`);
});
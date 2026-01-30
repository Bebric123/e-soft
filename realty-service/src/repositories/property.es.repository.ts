import { Client } from '@elastic/elasticsearch';
import { Property, PropertyId, SearchParams } from '../types';

const esClient = new Client({
  node: process.env.ELASTICSEARCH_NODE || 'http://localhost:9200'
});

export async function searchInElasticsearch(params: SearchParams): Promise<Property[]> {
  try {
    const must: any[] = [];

    if (params.district) {
      must.push({ match_phrase_prefix: { district: params.district } });
    }
    if (params.type) {
      must.push({ term: { type: params.type } });
    }
    if (params.minPrice !== undefined || params.maxPrice !== undefined) {
      const range: any = {};
      if (params.minPrice !== undefined) range.gte = params.minPrice;
      if (params.maxPrice !== undefined) range.lte = params.maxPrice;
      must.push({ range: { price: range } });
    }

    const query = must.length > 0 ? { bool: { must } } : { match_all: {} };

    const result = await esClient.search({
      index: 'properties',
      query,
      from: (params.page - 1) * params.limit,
      size: params.limit,
      sort: [{ updated_at: 'desc' }]
    });

    return result.hits.hits.map(hit => {
      const src = hit._source as any;
      return {
        id: src.id as PropertyId,
        title: src.title,
        price: src.price,
        area: src.area,
        district: src.district,
        type: src.type,
        updatedAt: new Date(src.updated_at),
        _source: { source: 'elasticsearch', fetchedAt: new Date() }
      };
    });
  } catch (err) {
    console.warn('Elasticsearch search failed:', err);
    return [];
  }
}
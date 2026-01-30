import { Property } from '../src/types';

function filterProperties(props: Property[], params: any): Property[] {
  return props.filter(p => {
    if (params.district && !p.district.toLowerCase().includes(params.district.toLowerCase())) return false;
    if (params.minPrice !== undefined && p.price < params.minPrice) return false;
    if (params.maxPrice !== undefined && p.price > params.maxPrice) return false;
    if (params.type && p.type !== params.type) return false;
    return true;
  });
}

test('filters by district and price', () => {
  const props: Property[] = [
    { id: '1' as any, title: 'A', price: 2000000, area: 50, district: 'Советский', type: 'apartment', updatedAt: new Date(), _source: { source: 'postgres', fetchedAt: new Date() } },
    { id: '2' as any, title: 'B', price: 6000000, area: 80, district: 'Ленинский', type: 'apartment', updatedAt: new Date(), _source: { source: 'postgres', fetchedAt: new Date() } }
  ];

  const filtered = filterProperties(props, { district: 'Советский', minPrice: 1000000, maxPrice: 5000000 });
  expect(filtered).toHaveLength(1);
  expect(filtered[0].id).toBe('1' as any);
});
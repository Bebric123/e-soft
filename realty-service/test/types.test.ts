import { PropertyId, PropertyType } from '../src/types';

test('TypeScript types are correct', () => {
  const id: PropertyId = 'prop-123' as PropertyId;
  const type: PropertyType = 'apartment';

  expect(typeof id).toBe('string');
  expect(type).toBe('apartment');
});
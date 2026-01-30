import { findByIds } from '../repositories/property.repository';
import { Property, PropertyId } from '../types';

export class PropertyService {
  async loadPropertiesByIds(ids: PropertyId[]): Promise<Property[]> {
    const found = await findByIds(ids, 5000);
    
    const foundIds = new Set(found.map(p => p.id));
    const missingIds = ids.filter(id => !foundIds.has(id));

    if (missingIds.length > 0) {
      console.warn('Some properties not found:', missingIds);
    }

    const idToProperty = new Map(found.map(p => [p.id, p]));
    return ids
      .map(id => idToProperty.get(id))
      .filter((p): p is Property => p != null);
  }
}
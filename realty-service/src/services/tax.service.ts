import { PropertyId, TaxInfo, Property } from "../types";
import { CriticalDataError } from "../error";
import { findByIds } from '../repositories/property.repository';
import { PropertyNotFoundError } from '../error';

export async function fetchTaxInfo(propertyId:PropertyId): Promise<TaxInfo> {
    await new Promise(r=>setTimeout(r, 150))

    if(propertyId === ('fail-tax' as PropertyId)){
        throw new CriticalDataError("Tax registry unreachable", "tax")
    }

    return {
        annualTax: 12500,
        taxRate: 0.0025,
        lastUpdate: new Date('2026-28-01'),
    };
}

export class PropertyService {
  async loadPropertiesByIds(ids: PropertyId[]): Promise<Property[]> {
    if (ids.length === 0) return [];
    if (ids.length > 50) throw new Error('Max 50 IDs allowed');

    const found = await findByIds(ids, 5000); 

    const foundIds = new Set(found.map(p => p.id));
    const missingIds = ids.filter(id => !foundIds.has(id));

    if (missingIds.length > 0) {
      console.warn('Some properties not found:', missingIds)
    }

    const idToProp = new Map(found.map(p => [p.id, p]));
    return ids
      .map(id => idToProp.get(id))
      .filter((p): p is Property => p != null);
  }
}
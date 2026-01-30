export type PropertyId = string & { readonly __brand: 'PropertyId' }

export type PropertyType = 'apartment' | 'house' | 'commercial';

export interface PropertySource {
    source: 'postgres' | 'redis' | 'elasticsearch';
    fetchedAt: Date;
}

export interface Property {
    id: PropertyId;
    title: string;
    price: number;
    area: number;
    district: string;
    type: PropertyType;
    updatedAt: Date;
    _source: PropertySource;
}

export interface AgentRating {
    agentId: string;
    rating: number;
    reviewCount: number;
}

export interface Photo {
    id: string;
    url: string;
    isDefault?: boolean;
}

export interface TaxInfo {
    annualTax: number;
    taxRate: number;
    lastUpdate: Date;
}

export interface PropertyDetails {
    property: Property;
    taxInfo: TaxInfo;

    agentRating?: AgentRating | null;
    photos?: Photo[];
}

export interface SearchParams {
  district?: string;
  minPrice?: number;
  maxPrice?: number;
  type?: PropertyType;
  page: number;
  limit: number;
}
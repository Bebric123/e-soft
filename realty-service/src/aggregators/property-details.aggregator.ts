import { 
  Property, 
  PropertyId, 
  PropertyDetails, 
  Photo, 
  TaxInfo 
} from "../types";
import { 
  CriticalDataError, 
  NonCriticalDataError, 
  PropertyNotFoundError 
} from "../error";
import { PropertyService } from "../services/property.service";
import { fetchAgentRating } from "../services/agent-rating.service";
import { fetchPhotos } from "../services/photo.service";
import { fetchTaxInfo } from "../services/tax.service";

export async function loadPropertyDetails(
  propertyId: PropertyId, 
  propertyService: PropertyService
): Promise<PropertyDetails> {
  const propertyPromise = propertyService.loadPropertiesByIds([propertyId]).then(props => {
    if (props.length === 0) {
      throw new PropertyNotFoundError([propertyId]);
    }
    return props[0];
  });

  const taxPromise = fetchTaxInfo(propertyId);
  
  const agentRatingPromise = fetchAgentRating(propertyId).catch(err => {
    console.warn('Failed to load agent rating:', err.message);
    return null;
  });
  
  const photosPromise = fetchPhotos(propertyId).catch(err => {
    console.warn('Failed to load photos:', err.message);
    return [];
  });

  let property: Property;
  let taxInfo: TaxInfo;

  try {
    [property, taxInfo] = await Promise.all([propertyPromise, taxPromise]);
  } catch (err) {
    if (err instanceof CriticalDataError) throw err;
    if (err instanceof PropertyNotFoundError) {
      throw new CriticalDataError(err.message, 'property');
    }
    throw new CriticalDataError('Unexpected error during critical data loading', 'property');
  }

  const [agentRating, photos] = await Promise.all([agentRatingPromise, photosPromise]);

  return {
    property,
    taxInfo,
    agentRating,
    photos,   
  };
}
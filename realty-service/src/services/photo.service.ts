import { PropertyId, Photo } from '../types';

export async function fetchPhotos(propertyId: PropertyId): Promise<Photo[]> {
  return [
    { id: 'default', url: 'https://i.pinimg.com/videos/thumbnails/originals/5b/28/2b/5b282b3da23df03b4d2f88e64fcde354.0000000.jpg', isDefault: true }
  ];
}
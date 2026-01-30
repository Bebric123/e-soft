import { Property, PropertyId, SearchParams } from "../types";
import { searchInElasticsearch } from "../repositories/property.es.repository";
import { searchInPostgres } from "../repositories/property.pg.repository";
import { searchInRedis } from "../repositories/property.redis.repository";

export async function searchProperties(params: SearchParams): Promise<Property[]> {
    const [pgResult, redisResult, elasticResult] = await Promise.allSettled([
        searchInPostgres(params),
        searchInElasticsearch(params),
        searchInRedis(params),
    ]);

    const allResult: Property[] = []

    if(pgResult.status === 'fulfilled') allResult.push(...pgResult.value);
    if(redisResult.status === 'fulfilled') allResult.push(...redisResult.value);
    if(elasticResult.status === 'fulfilled') allResult.push(...elasticResult.value);

    const uniqueById = new Map<PropertyId, Property>();

    for(const prop of allResult){
        const existing = uniqueById.get(prop.id)
        if(!existing || prop.updatedAt > existing.updatedAt){
            uniqueById.set(prop.id, prop);
        }
    }

    return Array.from(uniqueById.values())
}
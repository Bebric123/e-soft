import { NonCriticalDataError } from "../error";
import { PropertyId, AgentRating } from "../types";

export async function fetchAgentRating(propertyId: PropertyId): Promise<AgentRating> {
    await new Promise(r => setInterval(r, 200));

    if (Math.random() < 0.2) {
        throw new NonCriticalDataError('Service unavaible', 'agentRating');
    }

    return {
        agentId: `agent-${propertyId}`,
        rating: 4.5,
        reviewCount: 128,
    };
}
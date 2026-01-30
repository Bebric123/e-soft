export class PropertyNotFoundError extends Error {
    constructor(public readonly missindIds: string[]) {
        super(`Properties not found: ${missindIds.join(',')}`);
        this.name = 'PropertyNotFoundError';
    }
}

export class DataBaseError extends Error {
    constructor(message: string, public readonly originalError?: unknown) {
        super(message);
        this.name = 'DatabaseError';
    }
}

export class CriticalDataError extends Error {
    constructor(message: string, public readonly source: 'property' | 'tax') {
        super('Critical data error from ${source}: ${message}');
        this.name = 'CriticalError';
    }
}

export class NonCriticalDataError extends Error {
    constructor(message: string, public readonly source: 'agentRating' | 'photos') {
        super('Non-critical data error from ${source}: ${message}');
        this.name = "NonCriticalDataError";
    }
}
import z from 'zod';

export const healthSchema = z.object({
    status: z.enum(['ok', 'unavailable']),
    checks: z.object({
        database: z.enum(['ok', 'unavailable']),
    }),
    uptimeSeconds: z.number(),
    timestamp: z.iso.datetime(),
}).openapi('HealthResponse');

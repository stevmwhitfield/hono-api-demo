import z from 'zod';

export const healthSchema = z.object({
    status: z.literal('ok'),
    uptimeSeconds: z.number(),
    timestamp: z.iso.datetime(),
}).openapi('HealthResponse');

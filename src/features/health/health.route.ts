import process from 'node:process';
import { createRoute } from '@hono/zod-openapi';
import { StatusCodes } from 'http-status-codes';
import { pingDb } from '@/clients/db.js';
import { healthSchema } from '@/features/health/health.schema.js';
import { createRouter } from '@/lib/create-router.js';
import { jsonContent } from '@/lib/open-api.js';

export const healthRouter = createRouter();

const healthRoute = createRoute({
    tags: ['index'],
    method: 'get',
    path: '/',
    summary: 'Health Check',
    description: 'Indicates whether the system is running.',
    responses: {
        200: jsonContent(healthSchema, 'Process is live'),
        503: jsonContent(healthSchema, 'Process is not live'),
    },
});

healthRouter.openapi(healthRoute, async (c) => {
    const dbOk = await pingDb();
    const status = dbOk ? 'ok' : 'unavailable';
    return c.json({
        status,
        checks: { database: status },
        uptimeSeconds: Math.round(process.uptime()),
        timestamp: new Date().toISOString(),
    }, status === 'ok' ? StatusCodes.OK : StatusCodes.SERVICE_UNAVAILABLE);
});

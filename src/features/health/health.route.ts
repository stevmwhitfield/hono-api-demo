import process from 'node:process';
import { createRoute } from '@hono/zod-openapi';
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
    },
});

healthRouter.openapi(healthRoute, (c) => {
    return c.json({
        status: 'ok',
        uptimeSeconds: Math.round(process.uptime()),
        timestamp: new Date().toISOString(),
    });
});

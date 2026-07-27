import { createRoute } from '@hono/zod-openapi';
import { StatusCodes } from 'http-status-codes';
import { createRouter } from '@/lib/create-router.js';
import { jsonContent, messageResponseSchema } from '@/lib/open-api.js';

export const indexRouter = createRouter()
    .openapi(createRoute({
        method: 'get',
        path: '/',
        tags: ['index'],
        responses: {
            200: jsonContent(messageResponseSchema('Hono API'), 'Hono API Index'),
        },
    }), (c) => {
        return c.json({ message: 'Hono API' }, StatusCodes.OK);
    });

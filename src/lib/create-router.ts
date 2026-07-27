import type { ErrorBody } from '@/lib/generic-schemas.js';
import { OpenAPIHono } from '@hono/zod-openapi';
import { StatusCodes } from 'http-status-codes';

export function createRouter() {
    return new OpenAPIHono({
        defaultHook: (result, c) => {
            if (result.success) {
                return;
            }
            const errorBody: ErrorBody = {
                error: {
                    message: 'Request failed schema validation',
                    details: result.error.issues.map(issue => ({ path: issue.path.join('.'), message: issue.message })),
                    requestId: c.get('requestId'),
                },
            };
            return c.json(errorBody, StatusCodes.UNPROCESSABLE_ENTITY);
        },
    });
}

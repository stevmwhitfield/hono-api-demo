import type { Env, NotFoundHandler } from 'hono';
import type { ErrorBody } from '@/lib/generic-schemas.js';
import { ReasonPhrases, StatusCodes } from 'http-status-codes';

export const notFoundHandler: NotFoundHandler<Env> = (c) => {
    const errorBody: ErrorBody = {
        error: {
            message: `${ReasonPhrases.NOT_FOUND} - ${c.req.path}`,
            requestId: c.get('requestId'),
        },
    };
    return c.json(errorBody, StatusCodes.NOT_FOUND);
};

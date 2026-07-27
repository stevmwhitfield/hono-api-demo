import type { Env, ErrorHandler } from 'hono';
import type { ErrorBody } from '@/lib/generic-schemas.js';
import { HTTPException } from 'hono/http-exception';
import { ReasonPhrases, StatusCodes } from 'http-status-codes';
import { env } from '@/config/env.js';

export const errorHandler: ErrorHandler<Env> = (err, c) => {
    const log = c.get('logger');
    const requestId = c.get('requestId');

    const isProd = env.NODE_ENV === 'production';

    let errorBody: ErrorBody;
    if (err instanceof HTTPException) {
        errorBody = { error: { message: err.message, requestId } };
        return c.json(errorBody, err.status);
    }

    log.error({ err }, 'unhandled error');

    errorBody = {
        error: {
            message: ReasonPhrases.INTERNAL_SERVER_ERROR,
            details: isProd ? undefined : (err instanceof Error ? err.stack : undefined),
            requestId,
        },
    };
    return c.json(errorBody, StatusCodes.INTERNAL_SERVER_ERROR);
};

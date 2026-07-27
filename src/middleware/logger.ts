import type { Logger } from 'pino';
import { createMiddleware } from 'hono/factory';
import pino from 'pino';
import { env } from '@/config/env.js';

const isProduction = env.NODE_ENV === 'production';

export const pinoLogger = pino({
    level: env.LOG_LEVEL,
    base: {
        service: 'hono-api',
        env: env.NODE_ENV,
    },
    timestamp: pino.stdTimeFunctions.isoTime,
    redact: {
        paths: [
            'req.headers.authorization',
            'req.headers.cookie',
            'req.headers["x-api-key"]',
            'req.headers["x-auth-token"]',
            '*.password',
            '*.Password',
            '*.secret',
            '*.token',
            '*.accessToken',
            '*.refreshToken',
        ],
        censor: '[REDACTED]',
    },
    ...(isProduction
        ? {}
        : {
                transport: {
                    target: 'pino-pretty',
                    options: {
                        colorize: true,
                        translateTime: 'SYS:yyyy-mm-dd HH:MM:ss.l',
                        ignore: 'pid,hostname,env,service',
                    },
                },
            }),
    serializers: {
        err: pino.stdSerializers.err,
        req: pino.stdSerializers.req,
        res: (res: Response) => ({
            statusCode: res.status,
        }),
    },
});

declare module 'hono' {
    interface ContextVariableMap {
        logger: Logger;
    }
}

export const loggerMiddleware = createMiddleware(async (c, next) => {
    const requestId = c.get('requestId') ?? c.req.header('x-request-id');
    const logger = pinoLogger.child({ requestId });
    c.set('logger', logger);

    const start = performance.now();
    logger.info({ req: { method: c.req.method, url: c.req.path } }, 'incoming request');

    await next();

    const durationMs = Math.round(performance.now() - start);
    const status = c.res.status;

    const logData = { res: { status }, durationMs };

    if (status >= 500) {
        logger.error({ ...logData, ...(c.error && { err: c.error }) }, 'request failed');
    } else if (status >= 400) {
        logger.warn(logData, 'request rejected');
    } else {
        logger.info(logData, 'request completed');
    }
});

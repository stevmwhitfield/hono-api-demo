import { Scalar } from '@scalar/hono-api-reference';
import { bodyLimit } from 'hono/body-limit';
import { compress } from 'hono/compress';
import { contextStorage } from 'hono/context-storage';
import { cors } from 'hono/cors';
import { HTTPException } from 'hono/http-exception';
import { requestId } from 'hono/request-id';
import { secureHeaders } from 'hono/secure-headers';
import { timeout } from 'hono/timeout';
import { timing } from 'hono/timing';
import { ReasonPhrases, StatusCodes } from 'http-status-codes';
import { env } from '@/config/env.js';
import { healthRouter } from '@/features/health/health.route.js';
import { indexRouter } from '@/features/index/index.route.js';
import { tasksRouter } from '@/features/tasks/tasks.route.js';
import { createRouter } from '@/lib/create-router.js';
import { errorHandler } from '@/middleware/error-handler.js';
import { loggerMiddleware } from '@/middleware/logger.js';
import { notFoundHandler } from '@/middleware/not-found.js';
import { rateLimiter } from '@/middleware/rate-limiter.js';
import packageJSON from '../package.json' with { type: 'json' };

function createApp() {
    const app = createRouter();

    // --- Global middleware ------------------------------------------------------------------------------------------
    app.use(contextStorage());
    app.use(requestId());
    app.use(loggerMiddleware);
    app.use(timing());
    app.use(secureHeaders());
    app.use(compress());
    app.use(cors({ origin: ['https://internal.example.com'] }));
    app.use(bodyLimit({ maxSize: 1024 * 1024 })); // 1MB
    app.use(timeout(10_000));

    app.notFound(notFoundHandler);
    app.onError(errorHandler);

    // --- Routes -----------------------------------------------------------------------------------------------------
    app.route('/', indexRouter);
    app.route('/health', healthRouter);
    app.use('/api/v1/*', rateLimiter);
    app.route('/api/v1/tasks', tasksRouter);

    // Test routes for error handling
    if (env.NODE_ENV === 'test') {
        app.get('/error', () => {
            throw new HTTPException(StatusCodes.IM_A_TEAPOT, { message: ReasonPhrases.IM_A_TEAPOT });
        });

        app.get('/boom', () => {
            throw new HTTPException(StatusCodes.SERVICE_UNAVAILABLE, { message: ReasonPhrases.SERVICE_UNAVAILABLE });
        });
    }

    // -- OpenAPI docs + Scalar reference -----------------------------------------------------------------------------
    app.doc31('/doc', {
        openapi: '3.1.0',
        info: {
            title: 'Hono API',
            version: packageJSON.version,
        },
    });

    app.get('/reference', Scalar({
        url: '/doc',
        theme: 'bluePlanet',
        layout: 'classic',
        defaultHttpClient: {
            targetKey: 'js',
            clientKey: 'fetch',
        },
    }));

    return app;
}

export const app = createApp();
export type AppContext = typeof app;

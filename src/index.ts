import process from 'node:process';
import { serve } from '@hono/node-server';
import { closeDb, connectDb } from '@/clients/db.js';
import { env } from '@/config/env.js';
import { newTaskRepository } from '@/features/tasks/tasks.repository.js';
import { pinoLogger as log } from '@/middleware/logger.js';
import { purgeExpiredRateLimitBuckets } from '@/middleware/rate-limiter.js';
import { app } from './app.js';

async function run(): Promise<void> {
    const db = await connectDb();
    await newTaskRepository(db).ensureIndexes();

    const server = serve({ fetch: app.fetch, port: env.PORT, hostname: env.HOST }, (info) => {
        log.info({ port: info.port, host: env.HOST }, `Server is running on http://${env.HOST}:${info.port}`);
        log.info(`API reference available at http://${env.HOST}:${info.port}/reference`);
    });

    const cleanupInterval = setInterval(purgeExpiredRateLimitBuckets, 60_000);
    cleanupInterval.unref();

    let shuttingDown = false;
    const shutdown = (signal: string) => {
        if (shuttingDown) {
            return;
        }

        shuttingDown = true;
        log.warn(`${signal} received... shutting down gracefully`);

        clearInterval(cleanupInterval);

        const forceExitTimer = setTimeout(() => {
            log.error('graceful shutdown timed out... forcing exit');
            process.exit(1);
        }, env.SHUTDOWN_TIMEOUT_MS);
        forceExitTimer.unref();

        server.close(async (err) => {
            if (err) {
                log.error({ err }, 'error while closing server');
                process.exit(1);
            }
            await closeDb();
            clearTimeout(forceExitTimer);
            process.exit(0);
        });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));

    process.on('unhandledRejection', (reason) => {
        log.error({ reason }, 'unhandled promise rejection');
    });

    process.on('uncaughtException', (err) => {
        log.fatal({ err }, 'unhandled exception');
        process.exit(1);
    });
}

run().catch((err) => {
    log.fatal({ err }, 'failed to start server');
    process.exit(1);
});

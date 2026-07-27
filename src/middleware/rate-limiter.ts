import type { Context, Env, MiddlewareHandler } from 'hono';
import { getConnInfo } from '@hono/node-server/conninfo';
import { HTTPException } from 'hono/http-exception';
import { StatusCodes } from 'http-status-codes';
import { env } from '@/config/env.js';

interface WindowState {
    count: number;
    resetAt: number;
}

function resolveClientKey(c: Context<Env>) {
    return getConnInfo(c).remote.address ?? 'unknown';
}

const buckets = new Map<string, WindowState>();

export const rateLimiter: MiddlewareHandler<Env> = async (c, next) => {
    const now = Date.now();
    const key = resolveClientKey(c);
    const existing = buckets.get(key);

    if (!existing || existing.resetAt <= now) {
        buckets.set(key, { count: 1, resetAt: now + env.RATE_LIMIT_WINDOW_MS });
        await next();
        return;
    }

    if (existing.count >= env.RATE_LIMIT_MAX_REQUESTS) {
        const retryAfterSeconds = Math.ceil((existing.resetAt - now) / 1000);
        c.header('Retry-After', String(retryAfterSeconds));
        throw new HTTPException(StatusCodes.TOO_MANY_REQUESTS, { message: `Rate limit exceeded. Try again in ${retryAfterSeconds} seconds.` });
    }

    existing.count += 1;
    await next();
};

export function purgeExpiredRateLimitBuckets() {
    const now = Date.now();
    for (const [key, state] of buckets) {
        if (state.resetAt <= now) {
            buckets.delete(key);
        }
    }
}

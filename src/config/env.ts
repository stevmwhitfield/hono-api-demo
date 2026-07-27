import process, { loadEnvFile } from 'node:process';
import z from 'zod';

const EnvSchema = z.object({
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    HOST: z.string().min(1).default('localhost'),
    PORT: z.coerce.number().int().positive().default(3000),
    LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
    RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(60_000),
    RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().positive().default(120),
    SHUTDOWN_TIMEOUT_MS: z.coerce.number().int().positive().default(10_000),
    MONGO_URI: z.string().min(1),
    MONGO_DB_NAME: z.string().min(1),
});

export type Env = z.infer<typeof EnvSchema>;

function loadEnv(): Env {
    try {
        loadEnvFile();
    } catch (_) {
        if (process.env.NODE_ENV !== 'production') {
            console.warn('failed to load .env, file not found');
        }
    }
    const parsed = EnvSchema.safeParse(process.env);
    if (!parsed.success) {
        throw new Error(`invalid env config\n${z.prettifyError(parsed.error)}`);
    }
    return parsed.data;
}

export const env = loadEnv();

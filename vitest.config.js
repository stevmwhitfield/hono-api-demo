import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        alias: {
            '@': path.resolve(__dirname, './src'),
        },
        env: {
            MONGO_URI: 'mongodb://localhost:27017',
            MONGO_DB_NAME: 'test',
            LOG_LEVEL: 'silent',
        },
    },
});

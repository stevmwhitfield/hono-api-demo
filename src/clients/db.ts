import type { Db } from 'mongodb';
import { MongoClient } from 'mongodb';
import { env } from '@/config/env.js';
import { pinoLogger as log } from '@/middleware/logger.js';

const uri = env.MONGO_URI;
const database = env.MONGO_DB_NAME;

let client: MongoClient | null = null;
let db: Db | null = null;

export async function connectDb(): Promise<Db> {
    if (db) {
        return db;
    }

    client = new MongoClient(uri, { maxPoolSize: 10, serverSelectionTimeoutMS: 5000 });
    try {
        await client.connect();
    } catch (err) {
        await client.close().catch(() => {});
        client = null;
        throw err;
    }

    db = client.db(database);
    log.info({ database }, 'connected to mongodb');

    return db;
}

export async function closeDb(): Promise<void> {
    if (!client) {
        return;
    }
    try {
        await client.close();
        log.info('mongodb connection closed');
    } catch (err) {
        log.error({ err }, 'error while closing mongodb connection');
    } finally {
        client = null;
        db = null;
    }
}

export function getDb(): Db {
    if (!db) {
        throw new Error('db has not been initialized');
    }
    return db;
}

export async function pingDb(): Promise<boolean> {
    if (!db) {
        return false;
    }
    try {
        await db.command({ ping: 1 });
        return true;
    } catch {
        return false;
    }
}

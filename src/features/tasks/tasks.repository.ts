import type { Db, Sort } from 'mongodb';
import type { CreateTaskInput, TaskQuery, UpdateTaskInput } from '@/features/tasks/tasks.schema.js';
import { ObjectId } from 'mongodb';

export interface TaskDocument {
    _id: ObjectId;
    name: string;
    done: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export interface TaskRepository {
    ensureIndexes: () => Promise<void>;
    create: (task: CreateTaskInput) => Promise<TaskDocument>;
    findById: (id: string) => Promise<TaskDocument | null>;
    find: (query: TaskQuery) => Promise<{ items: TaskDocument[]; total: number }>;
    updateById: (id: string, task: UpdateTaskInput) => Promise<TaskDocument | null>;
    toggleDone: (id: string) => Promise<TaskDocument | null>;
    deleteById: (id: string) => Promise<boolean>;
}

export function newTaskRepository(db: Db): TaskRepository {
    const collection = db.collection<TaskDocument>('tasks');

    return {
        async ensureIndexes(): Promise<void> {
            await Promise.all([
                collection.createIndex({ createdAt: -1 }),
                collection.createIndex({ name: 'text' }),
                collection.createIndex({ done: 1 }),
            ]);
        },
        async create(task: CreateTaskInput): Promise<TaskDocument> {
            const now = new Date();
            const doc: TaskDocument = {
                _id: new ObjectId(),
                name: task.name,
                done: false,
                createdAt: now,
                updatedAt: now,
            };
            await collection.insertOne(doc);
            return doc;
        },
        async findById(id: string): Promise<TaskDocument | null> {
            return collection.findOne({ _id: new ObjectId(id) });
        },
        async find(query: TaskQuery): Promise<{ items: TaskDocument[]; total: number }> {
            const { sortBy, sortOrder, limit, page, done, search } = query;
            const filter: Record<string, unknown> = {};
            if (done !== undefined) {
                filter.done = done;
            }
            if (search) {
                filter.$text = { $search: query.search };
            }
            const sort: Sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };
            const skip = (page - 1) * limit;
            const [items, total] = await Promise.all([
                collection.find(filter).sort(sort).skip(skip).limit(limit).toArray(),
                collection.countDocuments(filter),
            ]);
            return { items, total };
        },
        async updateById(id: string, input: UpdateTaskInput): Promise<TaskDocument | null> {
            const update: Record<string, unknown> = { updatedAt: new Date() };
            if (input.done !== undefined) {
                update.done = input.done;
            }
            if (input.name !== undefined) {
                update.name = input.name;
            }
            return collection.findOneAndUpdate({ _id: new ObjectId(id) }, { $set: update }, { returnDocument: 'after' });
        },
        async toggleDone(id: string): Promise<TaskDocument | null> {
            const task = await collection.findOne({ _id: new ObjectId(id) });
            if (!task) {
                return null;
            }
            return collection.findOneAndUpdate(
                { _id: new ObjectId(id) },
                { $set: { done: !task.done, updatedAt: new Date() } },
                { returnDocument: 'after' },
            );
        },
        async deleteById(id: string): Promise<boolean> {
            const result = await collection.deleteOne({ _id: new ObjectId(id) });
            return result.deletedCount === 1;
        },
    };
}

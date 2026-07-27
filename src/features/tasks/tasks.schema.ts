import z from 'zod';
import { objectIdSchema } from '@/lib/generic-schemas.js';

export const taskSchema = z.object({
    id: z.string(),
    name: z.string(),
    done: z.boolean(),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
}).openapi('Task');

export const taskIdParamsSchema = z.object({ id: objectIdSchema }).openapi('TaskIdParams');

export const createTaskSchema = z.object({
    name: z.string().trim().min(1, { error: 'name is required' }).max(200, { error: 'name must be 200 chars or less' }),
}).openapi('CreateTaskInput');

export const updateTaskSchema = z.object({
    name: z.string().trim().min(1).max(200).optional(),
    done: z.boolean().optional(),
}).refine(data => Object.keys(data).length > 0).openapi('UpdateTaskInput');

const booleanQueryParam = z.preprocess(
    value => (value === 'true' ? true : value === 'false' ? false : value),
    z.boolean().optional(),
);

export const taskQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    done: booleanQueryParam,
    search: z.string().trim().optional(),
    sortBy: z
        .enum(['createdAt', 'updatedAt', 'name', 'done'])
        .default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
}).openapi('TaskQuery');

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type TaskQuery = z.infer<typeof taskQuerySchema>;
export type TaskDTO = z.infer<typeof taskSchema>;

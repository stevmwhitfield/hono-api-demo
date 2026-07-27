import { ObjectId } from 'mongodb';
import z from 'zod';

export const errorDetailSchema = z.object({
    message: z.string(),
    details: z.unknown().optional(),
    requestId: z.string().optional(),
}).openapi('ErrorResponse');

export const errorResponseSchema = z.object({ error: errorDetailSchema }).openapi('ErrorResponse');

export const paginationMetaSchema = z.object({
    page: z.number().int(),
    limit: z.number().int(),
    total: z.number().int(),
    totalPages: z.number().int(),
}).openapi('PaginationMeta');

export function paginatedResponseSchema<T extends z.ZodTypeAny>(itemSchema: T, name: string) {
    return z.object({
        data: z.array(itemSchema),
        meta: paginationMetaSchema,
    }).openapi(name);
}

export function successResponseSchema<T extends z.ZodTypeAny>(dataSchema: T, name: string) {
    return z.object({
        data: dataSchema,
    }).openapi(name);
}

export const objectIdSchema = z.string()
    .refine(v => ObjectId.isValid(v), { error: 'Must be a valid ObjectId' })
    .openapi({ param: { name: 'id', in: 'path' }, description: 'MongoDB ObjectId' });

export type ErrorBody = z.infer<typeof errorResponseSchema>;

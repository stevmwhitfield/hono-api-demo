import { z } from '@hono/zod-openapi';

export function jsonContent<T extends z.ZodType>(schema: T, description: string) {
    return { content: { 'application/json': { schema } }, description };
}

export function messageResponseSchema(exampleMessage = 'Hello World') {
    return z.object({ message: z.string() }).openapi({ example: { message: exampleMessage } });
}

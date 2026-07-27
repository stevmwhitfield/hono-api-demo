import { createRoute } from '@hono/zod-openapi';
import { createHandler, deleteHandler, getByIdHandler, listHandler, updateHandler } from '@/features/tasks/tasks.handler.js';
import { createTaskSchema, taskIdParamsSchema, taskQuerySchema, taskSchema, updateTaskSchema } from '@/features/tasks/tasks.schema.js';
import { createRouter } from '@/lib/create-router.js';
import { errorResponseSchema, paginatedResponseSchema, successResponseSchema } from '@/lib/generic-schemas.js';
import { jsonContent } from '@/lib/open-api.js';

export const tasksRouter = createRouter();

const tags = ['tasks'];

const notFoundResponse = jsonContent(errorResponseSchema, 'Task does not exist');
const validationErrorResponse = jsonContent(errorResponseSchema, 'Request failed schema validation');

const listRoute = createRoute({
    tags,
    method: 'get',
    path: '/',
    summary: 'List tasks',
    request: { query: taskQuerySchema },
    responses: {
        200: jsonContent(paginatedResponseSchema(taskSchema, 'TaskListResponse'), 'A page of tasks'),
    },
});
tasksRouter.openapi(listRoute, listHandler);

const getByIdRoute = createRoute({
    tags,
    method: 'get',
    path: '/{id}',
    summary: 'Get a task by id',
    request: { params: taskIdParamsSchema },
    responses: {
        200: jsonContent(successResponseSchema(taskSchema, 'TaskResponse'), 'The task'),
        404: notFoundResponse,
    },
});
tasksRouter.openapi(getByIdRoute, getByIdHandler);

const createTaskRoute = createRoute({
    tags,
    method: 'post',
    path: '/',
    summary: 'Create a tasks',
    request: {
        body: { required: true, content: { 'application/json': { schema: createTaskSchema } } },
    },
    responses: {
        201: jsonContent(successResponseSchema(taskSchema, 'TaskResponse'), 'The created task'),
        422: validationErrorResponse,
    },
});
tasksRouter.openapi(createTaskRoute, createHandler);

const updateRoute = createRoute({
    tags,
    method: 'patch',
    path: '/{id}',
    summary: 'Update a task',
    request: {
        params: taskIdParamsSchema,
        body: { required: true, content: { 'application/json': { schema: updateTaskSchema } } },
    },
    responses: {
        200: jsonContent(successResponseSchema(taskSchema, 'TaskResponse'), 'The updated task'),
        404: notFoundResponse,
        422: validationErrorResponse,
    },
});
tasksRouter.openapi(updateRoute, updateHandler);

const deleteRoute = createRoute({
    tags,
    method: 'delete',
    path: '/{id}',
    summary: 'Delete a task',
    request: { params: taskIdParamsSchema },
    responses: {
        204: { description: 'Task deleted' },
        404: notFoundResponse,
    },
});
tasksRouter.openapi(deleteRoute, deleteHandler);

export type ListRoute = typeof listRoute;
export type GetByIdRoute = typeof getByIdRoute;
export type CreateRoute = typeof createTaskRoute;
export type UpdateRoute = typeof updateRoute;
export type DeleteRoute = typeof deleteRoute;

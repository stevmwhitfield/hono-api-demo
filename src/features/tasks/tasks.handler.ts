import type { RouteHandler } from '@hono/zod-openapi';
import type { CreateRoute, DeleteRoute, GetByIdRoute, ListRoute, UpdateRoute } from '@/features/tasks/tasks.route.js';
import type { TaskService } from '@/features/tasks/tasks.service.js';
import { StatusCodes } from 'http-status-codes';
import { getDb } from '@/clients/db.js';
import { newTaskRepository } from '@/features/tasks/tasks.repository.js';
import { newTaskService } from '@/features/tasks/tasks.service.js';

function getService(): TaskService {
    return newTaskService(newTaskRepository(getDb()));
}

export const listHandler: RouteHandler<ListRoute> = async (c) => {
    const query = c.req.valid('query');
    const { items, total } = await getService().list(query);
    const totalPages = Math.max(1, Math.ceil(total / query.limit));

    return c.json({ data: items, meta: { page: query.page, limit: query.limit, total, totalPages } }, StatusCodes.OK);
};

export const getByIdHandler: RouteHandler<GetByIdRoute> = async (c) => {
    const { id } = c.req.valid('param');
    const task = await getService().getById(id);
    return c.json({ data: task }, StatusCodes.OK);
};

export const createHandler: RouteHandler<CreateRoute> = async (c) => {
    const input = c.req.valid('json');
    const task = await getService().create(input);
    return c.json({ data: task }, StatusCodes.CREATED);
};

export const updateHandler: RouteHandler<UpdateRoute> = async (c) => {
    const { id } = c.req.valid('param');
    const input = c.req.valid('json');
    const task = await getService().update(id, input);
    return c.json({ data: task }, StatusCodes.OK);
};

export const deleteHandler: RouteHandler<DeleteRoute> = async (c) => {
    const { id } = c.req.valid('param');
    await getService().delete(id);
    return c.body(null, StatusCodes.NO_CONTENT);
};

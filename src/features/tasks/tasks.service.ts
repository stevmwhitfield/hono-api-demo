import type { TaskDocument, TaskRepository } from '@/features/tasks/tasks.repository.js';
import type { CreateTaskInput, TaskDTO, TaskQuery, UpdateTaskInput } from '@/features/tasks/tasks.schema.js';
import { HTTPException } from 'hono/http-exception';
import { StatusCodes } from 'http-status-codes';

export interface TaskService {
    list: (query: TaskQuery) => Promise<{ items: TaskDTO[]; total: number }>;
    getById: (id: string) => Promise<TaskDTO>;
    create: (input: CreateTaskInput) => Promise<TaskDTO>;
    update: (id: string, input: UpdateTaskInput) => Promise<TaskDTO>;
    delete: (id: string) => Promise<void>;
}

export function newTaskService(repository: TaskRepository): TaskService {
    return {
        async list(query: TaskQuery): Promise<{ items: TaskDTO[]; total: number }> {
            const { items, total } = await repository.find(query);
            return { items: items.map(toDTO), total };
        },
        async getById(id: string): Promise<TaskDTO> {
            const doc = await repository.findById(id);
            if (!doc) {
                throw new HTTPException(StatusCodes.NOT_FOUND, { message: `Task with id "${id}" was not found` });
            }
            return toDTO(doc);
        },
        async create(input: CreateTaskInput): Promise<TaskDTO> {
            const doc = await repository.create(input);
            return toDTO(doc);
        },
        async update(id: string, input: UpdateTaskInput): Promise<TaskDTO> {
            const doc = await repository.updateById(id, input);
            if (!doc) {
                throw new HTTPException(StatusCodes.NOT_FOUND, { message: `Task with id "${id}" was not found` }); ;
            }
            return toDTO(doc);
        },
        async delete(id: string): Promise<void> {
            const doc = await repository.deleteById(id);
            if (!doc) {
                throw new HTTPException(StatusCodes.NOT_FOUND, { message: `Task with id "${id}" was not found` }); ;
            }
        },
    };
}

function toDTO(doc: TaskDocument): TaskDTO {
    const { _id, name, done, createdAt, updatedAt } = doc;
    return {
        id: _id.toHexString(),
        name,
        done,
        createdAt: createdAt.toISOString(),
        updatedAt: updatedAt.toISOString(),
    };
}

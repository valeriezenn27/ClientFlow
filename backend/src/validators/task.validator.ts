import { z } from 'zod';

export const createTaskSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required').max(300),
    description: z.string().max(2000).optional(),
    projectId: z.string().min(1, 'Project is required'),
    assigneeId: z.string().min(1).optional().nullable(),
    status: z.enum(['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE']).optional(),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
    dueDate: z.string().datetime({ offset: true }).or(z.string().date()).optional().nullable(),
  }),
});

export const updateTaskSchema = z.object({
  body: z.object({
    title: z.string().min(1).max(300).optional(),
    description: z.string().max(2000).optional().nullable(),
    projectId: z.string().min(1).optional(),
    assigneeId: z.string().min(1).optional().nullable(),
    status: z.enum(['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE']).optional(),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
    dueDate: z.string().datetime({ offset: true }).or(z.string().date()).optional().nullable(),
  }),
  params: z.object({ id: z.string().min(1) }),
});

export const updateTaskStatusSchema = z.object({
  body: z.object({
    status: z.enum(['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE']),
  }),
  params: z.object({ id: z.string().min(1) }),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>['body'];
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>['body'];

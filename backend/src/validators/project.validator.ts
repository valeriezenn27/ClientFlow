import { z } from 'zod';

export const createProjectSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required').max(200),
    description: z.string().max(1000).optional(),
    clientId: z.string().min(1, 'Client is required'),
    status: z.enum(['PLANNING', 'ACTIVE', 'ON_HOLD', 'COMPLETED']).optional(),
    startDate: z.string().datetime({ offset: true }).or(z.string().date()).optional(),
    endDate: z.string().datetime({ offset: true }).or(z.string().date()).optional(),
    budget: z.number().positive('Budget must be positive').optional(),
    hourlyRate: z.number().positive('Hourly rate must be positive').optional(),
  }),
});

export const updateProjectSchema = z.object({
  body: z.object({
    name: z.string().min(1).max(200).optional(),
    description: z.string().max(1000).optional(),
    clientId: z.string().min(1).optional(),
    status: z.enum(['PLANNING', 'ACTIVE', 'ON_HOLD', 'COMPLETED']).optional(),
    startDate: z.string().datetime({ offset: true }).or(z.string().date()).optional().nullable(),
    endDate: z.string().datetime({ offset: true }).or(z.string().date()).optional().nullable(),
    budget: z.number().positive().optional().nullable(),
    hourlyRate: z.number().positive().optional().nullable(),
  }),
  params: z.object({ id: z.string().min(1) }),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>['body'];
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>['body'];

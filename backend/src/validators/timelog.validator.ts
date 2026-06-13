import { z } from 'zod';

export const createTimeLogSchema = z.object({
  body: z.object({
    projectId: z.string().min(1, 'Project is required'),
    taskId: z.string().min(1).optional().nullable(),
    hours: z
      .number()
      .positive('Hours must be greater than 0')
      .max(24, 'Hours cannot exceed 24 per entry'),
    workDate: z.string().min(1, 'Work date is required'),
    notes: z.string().max(1000).optional(),
    billable: z.boolean().optional(),
  }),
});

export const updateTimeLogSchema = z.object({
  body: z.object({
    projectId: z.string().min(1).optional(),
    taskId: z.string().min(1).optional().nullable(),
    hours: z.number().positive().max(24).optional(),
    workDate: z.string().min(1).optional(),
    notes: z.string().max(1000).optional().nullable(),
    billable: z.boolean().optional(),
  }),
  params: z.object({ id: z.string().min(1) }),
});

export type CreateTimeLogInput = z.infer<typeof createTimeLogSchema>['body'];
export type UpdateTimeLogInput = z.infer<typeof updateTimeLogSchema>['body'];

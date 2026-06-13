import { z } from 'zod';

export const createInvoiceSchema = z.object({
  body: z.object({
    clientId: z.string().min(1, 'Client is required'),
    projectId: z.string().min(1, 'Project is required'),
    timeLogIds: z.array(z.string()).min(1, 'Select at least one time log'),
    dueDate: z.string().datetime({ offset: true }).or(z.string().date()).optional().nullable(),
    notes: z.string().max(1000).optional(),
  }),
});

export const updateInvoiceSchema = z.object({
  body: z.object({
    notes: z.string().max(1000).optional().nullable(),
    dueDate: z.string().datetime({ offset: true }).or(z.string().date()).optional().nullable(),
  }),
  params: z.object({ id: z.string().min(1) }),
});

export const updateInvoiceStatusSchema = z.object({
  body: z.object({
    status: z.enum(['DRAFT', 'SENT', 'PAID', 'OVERDUE']),
  }),
  params: z.object({ id: z.string().min(1) }),
});

export type CreateInvoiceInput = z.infer<typeof createInvoiceSchema>['body'];
export type UpdateInvoiceInput = z.infer<typeof updateInvoiceSchema>['body'];

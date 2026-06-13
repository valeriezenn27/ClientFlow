import { z } from 'zod';

export const createClientSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required').max(200),
    contactPerson: z.string().min(1, 'Contact person is required').max(200),
    email: z.string().email('Invalid email address'),
    company: z.string().min(1, 'Company is required').max(200),
    status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
  }),
});

export const updateClientSchema = z.object({
  body: z.object({
    name: z.string().min(1).max(200).optional(),
    contactPerson: z.string().min(1).max(200).optional(),
    email: z.string().email('Invalid email address').optional(),
    company: z.string().min(1).max(200).optional(),
    status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
  }),
  params: z.object({ id: z.string().min(1) }),
});

export type CreateClientInput = z.infer<typeof createClientSchema>['body'];
export type UpdateClientInput = z.infer<typeof updateClientSchema>['body'];

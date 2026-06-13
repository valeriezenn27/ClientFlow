import { prisma } from '../lib/prisma';

interface CreateAuditLogParams {
  userId?: string;
  action: string;
  entity: string;
  entityId?: string;
  details?: object;
}

/**
 * Creates an audit log entry. Errors are swallowed so they never
 * block the primary operation.
 */
export const createAuditLog = async (params: CreateAuditLogParams): Promise<void> => {
  try {
    await prisma.auditLog.create({
      data: {
        userId: params.userId,
        action: params.action,
        entity: params.entity,
        entityId: params.entityId,
        details: params.details,
      },
    });
  } catch (error) {
    console.error('Failed to create audit log:', error);
  }
};

import { prisma } from '../lib/prisma';

export const getAuditLogs = async (filters?: { entity?: string; limit?: number }) => {
  return prisma.auditLog.findMany({
    where: {
      ...(filters?.entity && { entity: filters.entity }),
    },
    include: {
      user: { select: { id: true, name: true, email: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: filters?.limit ?? 200,
  });
};

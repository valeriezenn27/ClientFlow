import { prisma } from '../lib/prisma';
import { AppError } from '../middleware/error.middleware';
import { CreateTimeLogInput, UpdateTimeLogInput } from '../validators/timelog.validator';

const timeLogInclude = {
  project: { select: { id: true, name: true } },
  task: { select: { id: true, title: true } },
  user: { select: { id: true, name: true, email: true } },
};

export const getAllTimeLogs = async (filters?: {
  projectId?: string;
  taskId?: string;
  userId?: string;
  billable?: boolean;
}) => {
  return prisma.timeLog.findMany({
    where: {
      ...(filters?.projectId && { projectId: filters.projectId }),
      ...(filters?.taskId && { taskId: filters.taskId }),
      ...(filters?.userId && { userId: filters.userId }),
      ...(filters?.billable !== undefined && { billable: filters.billable }),
    },
    include: timeLogInclude,
    orderBy: { workDate: 'desc' },
  });
};

export const getTimeLogById = async (id: string) => {
  const log = await prisma.timeLog.findUnique({ where: { id }, include: timeLogInclude });
  if (!log) throw new AppError('Time log not found.', 404);
  return log;
};

export const createTimeLog = async (data: CreateTimeLogInput, userId: string) => {
  return prisma.timeLog.create({
    data: {
      projectId: data.projectId,
      taskId: data.taskId ?? null,
      userId,
      hours: data.hours,
      workDate: new Date(data.workDate),
      notes: data.notes,
      billable: data.billable ?? true,
    },
    include: timeLogInclude,
  });
};

export const updateTimeLog = async (
  id: string,
  data: UpdateTimeLogInput,
  userId: string,
  userRole: string
) => {
  const log = await getTimeLogById(id);

  // Only the owner or an admin/PM can update a time log
  if (log.userId !== userId && !['ADMIN', 'PROJECT_MANAGER'].includes(userRole)) {
    throw new AppError('You can only edit your own time logs.', 403);
  }

  return prisma.timeLog.update({
    where: { id },
    data: {
      projectId: data.projectId,
      taskId: data.taskId,
      hours: data.hours,
      workDate: data.workDate ? new Date(data.workDate) : undefined,
      notes: data.notes,
      billable: data.billable,
    },
    include: timeLogInclude,
  });
};

export const deleteTimeLog = async (id: string, userId: string, userRole: string) => {
  const log = await getTimeLogById(id);

  if (log.userId !== userId && !['ADMIN', 'PROJECT_MANAGER'].includes(userRole)) {
    throw new AppError('You can only delete your own time logs.', 403);
  }

  return prisma.timeLog.delete({ where: { id } });
};

export const getUnbilledTimeLogs = async (projectId: string) => {
  return prisma.timeLog.findMany({
    where: { projectId, billable: true, invoiced: false },
    include: timeLogInclude,
    orderBy: { workDate: 'desc' },
  });
};

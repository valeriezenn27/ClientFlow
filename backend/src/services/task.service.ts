import { TaskStatus } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { AppError } from '../middleware/error.middleware';
import { CreateTaskInput, UpdateTaskInput } from '../validators/task.validator';

const taskInclude = {
  project: { select: { id: true, name: true } },
  assignee: { select: { id: true, name: true, email: true } },
};

export const getAllTasks = async (filters?: {
  projectId?: string;
  status?: TaskStatus;
  assigneeId?: string;
}) => {
  return prisma.task.findMany({
    where: {
      ...(filters?.projectId && { projectId: filters.projectId }),
      ...(filters?.status && { status: filters.status }),
      ...(filters?.assigneeId && { assigneeId: filters.assigneeId }),
    },
    include: taskInclude,
    orderBy: { createdAt: 'desc' },
  });
};

export const getTaskById = async (id: string) => {
  const task = await prisma.task.findUnique({ where: { id }, include: taskInclude });
  if (!task) throw new AppError('Task not found.', 404);
  return task;
};

export const createTask = async (data: CreateTaskInput) => {
  return prisma.task.create({
    data: {
      title: data.title,
      description: data.description,
      projectId: data.projectId,
      assigneeId: data.assigneeId ?? null,
      status: data.status ?? 'TODO',
      priority: data.priority ?? 'MEDIUM',
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
    },
    include: taskInclude,
  });
};

export const updateTask = async (id: string, data: UpdateTaskInput) => {
  await getTaskById(id);
  return prisma.task.update({
    where: { id },
    data: {
      title: data.title,
      description: data.description,
      projectId: data.projectId,
      assigneeId: data.assigneeId,
      status: data.status,
      priority: data.priority,
      dueDate: data.dueDate !== undefined ? (data.dueDate ? new Date(data.dueDate) : null) : undefined,
    },
    include: taskInclude,
  });
};

export const updateTaskStatus = async (id: string, status: TaskStatus) => {
  await getTaskById(id);
  return prisma.task.update({
    where: { id },
    data: { status },
    include: taskInclude,
  });
};

export const deleteTask = async (id: string) => {
  await getTaskById(id);
  return prisma.task.delete({ where: { id } });
};

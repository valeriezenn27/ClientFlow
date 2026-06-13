import { ProjectStatus } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { AppError } from '../middleware/error.middleware';
import { CreateProjectInput, UpdateProjectInput } from '../validators/project.validator';

export const getAllProjects = async (filters?: {
  clientId?: string;
  status?: ProjectStatus;
}) => {
  return prisma.project.findMany({
    where: {
      ...(filters?.clientId && { clientId: filters.clientId }),
      ...(filters?.status && { status: filters.status }),
    },
    include: {
      client: { select: { id: true, name: true, company: true } },
      _count: { select: { tasks: true, timeLogs: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
};

export const getProjectById = async (id: string) => {
  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      client: true,
      _count: { select: { tasks: true, timeLogs: true, invoices: true } },
    },
  });
  if (!project) throw new AppError('Project not found.', 404);
  return project;
};

export const createProject = async (data: CreateProjectInput) => {
  return prisma.project.create({
    data: {
      name: data.name,
      description: data.description,
      clientId: data.clientId,
      status: data.status ?? 'PLANNING',
      startDate: data.startDate ? new Date(data.startDate) : undefined,
      endDate: data.endDate ? new Date(data.endDate) : undefined,
      budget: data.budget,
      hourlyRate: data.hourlyRate,
    },
    include: { client: { select: { id: true, name: true, company: true } } },
  });
};

export const updateProject = async (id: string, data: UpdateProjectInput) => {
  await getProjectById(id);
  return prisma.project.update({
    where: { id },
    data: {
      name: data.name,
      description: data.description,
      clientId: data.clientId,
      status: data.status,
      startDate: data.startDate !== undefined ? (data.startDate ? new Date(data.startDate) : null) : undefined,
      endDate: data.endDate !== undefined ? (data.endDate ? new Date(data.endDate) : null) : undefined,
      budget: data.budget,
      hourlyRate: data.hourlyRate,
    },
    include: { client: { select: { id: true, name: true, company: true } } },
  });
};

export const deleteProject = async (id: string) => {
  await getProjectById(id);
  return prisma.project.delete({ where: { id } });
};

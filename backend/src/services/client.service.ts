import { prisma } from '../lib/prisma';
import { AppError } from '../middleware/error.middleware';
import { CreateClientInput, UpdateClientInput } from '../validators/client.validator';

export const getAllClients = async () => {
  return prisma.client.findMany({
    orderBy: { createdAt: 'desc' },
    include: { _count: { select: { projects: true } } },
  });
};

export const getClientById = async (id: string) => {
  const client = await prisma.client.findUnique({
    where: { id },
    include: {
      projects: {
        select: { id: true, name: true, status: true },
        orderBy: { createdAt: 'desc' },
      },
    },
  });
  if (!client) throw new AppError('Client not found.', 404);
  return client;
};

export const createClient = async (data: CreateClientInput) => {
  return prisma.client.create({ data });
};

export const updateClient = async (id: string, data: UpdateClientInput) => {
  await getClientById(id);
  return prisma.client.update({ where: { id }, data });
};

export const deleteClient = async (id: string) => {
  await getClientById(id);
  return prisma.client.delete({ where: { id } });
};

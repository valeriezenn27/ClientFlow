import { Request, Response } from 'express';
import * as clientService from '../services/client.service';
import { createAuditLog } from '../utils/audit';

export const getClients = async (req: Request, res: Response): Promise<void> => {
  const clients = await clientService.getAllClients();
  res.json(clients);
};

export const getClient = async (req: Request, res: Response): Promise<void> => {
  const client = await clientService.getClientById(req.params.id);
  res.json(client);
};

export const createClient = async (req: Request, res: Response): Promise<void> => {
  const client = await clientService.createClient(req.body);
  await createAuditLog({
    userId: req.user?.userId,
    action: 'CREATE',
    entity: 'CLIENT',
    entityId: client.id,
    details: { name: client.name },
  });
  res.status(201).json(client);
};

export const updateClient = async (req: Request, res: Response): Promise<void> => {
  const client = await clientService.updateClient(req.params.id, req.body);
  await createAuditLog({
    userId: req.user?.userId,
    action: 'UPDATE',
    entity: 'CLIENT',
    entityId: client.id,
    details: { name: client.name },
  });
  res.json(client);
};

export const deleteClient = async (req: Request, res: Response): Promise<void> => {
  await clientService.deleteClient(req.params.id);
  await createAuditLog({
    userId: req.user?.userId,
    action: 'DELETE',
    entity: 'CLIENT',
    entityId: req.params.id,
  });
  res.status(204).send();
};

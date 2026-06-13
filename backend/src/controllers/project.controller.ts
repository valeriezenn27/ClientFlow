import { Request, Response } from 'express';
import { ProjectStatus } from '@prisma/client';
import * as projectService from '../services/project.service';
import { createAuditLog } from '../utils/audit';

export const getProjects = async (req: Request, res: Response): Promise<void> => {
  const { clientId, status } = req.query;
  const projects = await projectService.getAllProjects({
    clientId: clientId as string | undefined,
    status: status as ProjectStatus | undefined,
  });
  res.json(projects);
};

export const getProject = async (req: Request, res: Response): Promise<void> => {
  const project = await projectService.getProjectById(req.params.id);
  res.json(project);
};

export const createProject = async (req: Request, res: Response): Promise<void> => {
  const project = await projectService.createProject(req.body);
  await createAuditLog({
    userId: req.user?.userId,
    action: 'CREATE',
    entity: 'PROJECT',
    entityId: project.id,
    details: { name: project.name, status: project.status },
  });
  res.status(201).json(project);
};

export const updateProject = async (req: Request, res: Response): Promise<void> => {
  const project = await projectService.updateProject(req.params.id, req.body);
  await createAuditLog({
    userId: req.user?.userId,
    action: 'UPDATE',
    entity: 'PROJECT',
    entityId: project.id,
    details: { name: project.name, status: project.status },
  });
  res.json(project);
};

export const deleteProject = async (req: Request, res: Response): Promise<void> => {
  await projectService.deleteProject(req.params.id);
  await createAuditLog({
    userId: req.user?.userId,
    action: 'DELETE',
    entity: 'PROJECT',
    entityId: req.params.id,
  });
  res.status(204).send();
};

import { Request, Response } from 'express';
import { TaskStatus } from '@prisma/client';
import * as taskService from '../services/task.service';
import { createAuditLog } from '../utils/audit';

export const getTasks = async (req: Request, res: Response): Promise<void> => {
  const { projectId, status, assigneeId } = req.query;
  const tasks = await taskService.getAllTasks({
    projectId: projectId as string | undefined,
    status: status as TaskStatus | undefined,
    assigneeId: assigneeId as string | undefined,
  });
  res.json(tasks);
};

export const getTask = async (req: Request, res: Response): Promise<void> => {
  const task = await taskService.getTaskById(req.params.id);
  res.json(task);
};

export const createTask = async (req: Request, res: Response): Promise<void> => {
  const task = await taskService.createTask(req.body);
  await createAuditLog({
    userId: req.user?.userId,
    action: 'CREATE',
    entity: 'TASK',
    entityId: task.id,
    details: { title: task.title, status: task.status },
  });
  res.status(201).json(task);
};

export const updateTask = async (req: Request, res: Response): Promise<void> => {
  const task = await taskService.updateTask(req.params.id, req.body);
  await createAuditLog({
    userId: req.user?.userId,
    action: 'UPDATE',
    entity: 'TASK',
    entityId: task.id,
    details: { title: task.title, status: task.status },
  });
  res.json(task);
};

export const updateTaskStatus = async (req: Request, res: Response): Promise<void> => {
  const { status } = req.body;
  const task = await taskService.updateTaskStatus(req.params.id, status);
  await createAuditLog({
    userId: req.user?.userId,
    action: 'UPDATE_STATUS',
    entity: 'TASK',
    entityId: task.id,
    details: { title: task.title, newStatus: status },
  });
  res.json(task);
};

export const deleteTask = async (req: Request, res: Response): Promise<void> => {
  await taskService.deleteTask(req.params.id);
  await createAuditLog({
    userId: req.user?.userId,
    action: 'DELETE',
    entity: 'TASK',
    entityId: req.params.id,
  });
  res.status(204).send();
};

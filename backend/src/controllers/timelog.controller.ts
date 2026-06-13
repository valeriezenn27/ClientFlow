import { Request, Response } from 'express';
import * as timeLogService from '../services/timelog.service';
import { createAuditLog } from '../utils/audit';

export const getTimeLogs = async (req: Request, res: Response): Promise<void> => {
  const { projectId, taskId, billable } = req.query;
  const logs = await timeLogService.getAllTimeLogs({
    projectId: projectId as string | undefined,
    taskId: taskId as string | undefined,
    billable: billable !== undefined ? billable === 'true' : undefined,
  });
  res.json(logs);
};

export const getTimeLog = async (req: Request, res: Response): Promise<void> => {
  const log = await timeLogService.getTimeLogById(req.params.id);
  res.json(log);
};

export const createTimeLog = async (req: Request, res: Response): Promise<void> => {
  const log = await timeLogService.createTimeLog(req.body, req.user!.userId);
  await createAuditLog({
    userId: req.user?.userId,
    action: 'CREATE',
    entity: 'TIME_LOG',
    entityId: log.id,
    details: { hours: log.hours, billable: log.billable },
  });
  res.status(201).json(log);
};

export const updateTimeLog = async (req: Request, res: Response): Promise<void> => {
  const log = await timeLogService.updateTimeLog(
    req.params.id,
    req.body,
    req.user!.userId,
    req.user!.role
  );
  res.json(log);
};

export const deleteTimeLog = async (req: Request, res: Response): Promise<void> => {
  await timeLogService.deleteTimeLog(req.params.id, req.user!.userId, req.user!.role);
  res.status(204).send();
};

export const getUnbilledTimeLogs = async (req: Request, res: Response): Promise<void> => {
  const { projectId } = req.params;
  const logs = await timeLogService.getUnbilledTimeLogs(projectId);
  res.json(logs);
};

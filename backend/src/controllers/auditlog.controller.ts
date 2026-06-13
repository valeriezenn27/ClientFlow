import { Request, Response } from 'express';
import { getAuditLogs } from '../services/auditlog.service';

export const getAuditLogsHandler = async (req: Request, res: Response): Promise<void> => {
  const { entity, limit } = req.query;
  const logs = await getAuditLogs({
    entity: entity as string | undefined,
    limit: limit ? parseInt(limit as string, 10) : undefined,
  });
  res.json(logs);
};

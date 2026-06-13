import { Request, Response } from 'express';
import { registerUser, loginUser, getMe } from '../services/auth.service';
import { createAuditLog } from '../utils/audit';

export const register = async (req: Request, res: Response): Promise<void> => {
  const result = await registerUser(req.body);
  await createAuditLog({
    userId: result.user.id,
    action: 'REGISTER',
    entity: 'USER',
    entityId: result.user.id,
    details: { email: result.user.email, role: result.user.role },
  });
  res.status(201).json(result);
};

export const login = async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body;
  const result = await loginUser(email, password);
  await createAuditLog({
    userId: result.user.id,
    action: 'LOGIN',
    entity: 'USER',
    entityId: result.user.id,
  });
  res.json(result);
};

export const me = async (req: Request, res: Response): Promise<void> => {
  const user = await getMe(req.user!.userId);
  res.json(user);
};

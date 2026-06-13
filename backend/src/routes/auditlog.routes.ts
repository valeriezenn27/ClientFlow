import { Router } from 'express';
import { getAuditLogsHandler } from '../controllers/auditlog.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);
router.use(authorize('ADMIN'));

router.get('/', getAuditLogsHandler);

export default router;

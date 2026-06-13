import { Router } from 'express';
import {
  getTimeLogs,
  getTimeLog,
  createTimeLog,
  updateTimeLog,
  deleteTimeLog,
  getUnbilledTimeLogs,
} from '../controllers/timelog.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { createTimeLogSchema, updateTimeLogSchema } from '../validators/timelog.validator';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: TimeLogs
 *   description: Time log management
 */

router.use(authenticate);

router.get('/', getTimeLogs);
router.post('/', validate(createTimeLogSchema), createTimeLog);
router.get('/unbilled/:projectId', getUnbilledTimeLogs);
router.get('/:id', getTimeLog);
router.put('/:id', validate(updateTimeLogSchema), updateTimeLog);
router.delete('/:id', deleteTimeLog);

export default router;

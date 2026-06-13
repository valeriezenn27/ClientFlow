import { Router } from 'express';
import { getStats, getRevenueChart, getHoursChart } from '../controllers/dashboard.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/stats', getStats);
router.get('/revenue-chart', getRevenueChart);
router.get('/hours-chart', getHoursChart);

export default router;

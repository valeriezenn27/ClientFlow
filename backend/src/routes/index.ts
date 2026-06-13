import { Router } from 'express';
import authRoutes from './auth.routes';
import clientRoutes from './client.routes';
import projectRoutes from './project.routes';
import taskRoutes from './task.routes';
import timeLogRoutes from './timelog.routes';
import invoiceRoutes from './invoice.routes';
import dashboardRoutes from './dashboard.routes';
import auditLogRoutes from './auditlog.routes';
import userRoutes from './user.routes';

export const router = Router();

router.use('/auth', authRoutes);
router.use('/clients', clientRoutes);
router.use('/projects', projectRoutes);
router.use('/tasks', taskRoutes);
router.use('/timelogs', timeLogRoutes);
router.use('/invoices', invoiceRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/audit-logs', auditLogRoutes);
router.use('/users', userRoutes);

import { Request, Response } from 'express';
import * as dashboardService from '../services/dashboard.service';

export const getStats = async (_req: Request, res: Response): Promise<void> => {
  const stats = await dashboardService.getDashboardStats();
  res.json(stats);
};

export const getRevenueChart = async (_req: Request, res: Response): Promise<void> => {
  const data = await dashboardService.getRevenueChartData();
  res.json(data);
};

export const getHoursChart = async (_req: Request, res: Response): Promise<void> => {
  const data = await dashboardService.getHoursChartData();
  res.json(data);
};

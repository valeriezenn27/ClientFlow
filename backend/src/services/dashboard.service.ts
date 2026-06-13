import { prisma } from '../lib/prisma';

export const getDashboardStats = async () => {
  const [
    totalClients,
    totalProjects,
    openTasks,
    completedTasks,
    unpaidInvoices,
    billableHoursResult,
  ] = await Promise.all([
    prisma.client.count({ where: { status: 'ACTIVE' } }),
    prisma.project.count(),
    prisma.task.count({ where: { status: { in: ['TODO', 'IN_PROGRESS', 'REVIEW'] } } }),
    prisma.task.count({ where: { status: 'DONE' } }),
    prisma.invoice.count({ where: { status: { in: ['DRAFT', 'SENT', 'OVERDUE'] } } }),
    prisma.timeLog.aggregate({
      where: { billable: true },
      _sum: { hours: true },
    }),
  ]);

  return {
    totalClients,
    totalProjects,
    openTasks,
    completedTasks,
    unpaidInvoices,
    totalBillableHours: Number(billableHoursResult._sum.hours ?? 0),
  };
};

export const getRevenueChartData = async () => {
  const projects = await prisma.project.findMany({
    select: {
      id: true,
      name: true,
      invoices: {
        where: { status: 'PAID' },
        select: { totalAmount: true },
      },
    },
    orderBy: { name: 'asc' },
  });

  return projects
    .map((p) => ({
      project: p.name.length > 20 ? p.name.substring(0, 20) + '…' : p.name,
      revenue: p.invoices.reduce((sum, inv) => sum + Number(inv.totalAmount), 0),
    }))
    .filter((p) => p.revenue > 0);
};

export const getHoursChartData = async () => {
  const projects = await prisma.project.findMany({
    select: {
      id: true,
      name: true,
      timeLogs: {
        where: { billable: true },
        select: { hours: true },
      },
    },
    orderBy: { name: 'asc' },
  });

  return projects
    .map((p) => ({
      project: p.name.length > 20 ? p.name.substring(0, 20) + '…' : p.name,
      hours: Number(
        p.timeLogs.reduce((sum, log) => sum + Number(log.hours), 0).toFixed(2)
      ),
    }))
    .filter((p) => p.hours > 0);
};

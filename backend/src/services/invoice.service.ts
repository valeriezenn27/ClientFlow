import { InvoiceStatus } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { AppError } from '../middleware/error.middleware';
import { CreateInvoiceInput, UpdateInvoiceInput } from '../validators/invoice.validator';

const invoiceInclude = {
  client: { select: { id: true, name: true, email: true, company: true, contactPerson: true } },
  project: { select: { id: true, name: true, hourlyRate: true } },
  items: true,
};

/** Generates the next sequential invoice number: INV-YYYY-NNN */
const generateInvoiceNumber = async (): Promise<string> => {
  const year = new Date().getFullYear();
  const latest = await prisma.invoice.findFirst({
    where: { invoiceNumber: { startsWith: `INV-${year}-` } },
    orderBy: { createdAt: 'desc' },
  });

  let next = 1;
  if (latest) {
    const parts = latest.invoiceNumber.split('-');
    next = parseInt(parts[2], 10) + 1;
  }
  return `INV-${year}-${String(next).padStart(3, '0')}`;
};

export const getAllInvoices = async (filters?: {
  clientId?: string;
  projectId?: string;
  status?: InvoiceStatus;
}) => {
  return prisma.invoice.findMany({
    where: {
      ...(filters?.clientId && { clientId: filters.clientId }),
      ...(filters?.projectId && { projectId: filters.projectId }),
      ...(filters?.status && { status: filters.status }),
    },
    include: invoiceInclude,
    orderBy: { createdAt: 'desc' },
  });
};

export const getInvoiceById = async (id: string) => {
  const invoice = await prisma.invoice.findUnique({ where: { id }, include: invoiceInclude });
  if (!invoice) throw new AppError('Invoice not found.', 404);
  return invoice;
};

export const createInvoice = async (data: CreateInvoiceInput) => {
  const project = await prisma.project.findUnique({ where: { id: data.projectId } });
  if (!project) throw new AppError('Project not found.', 404);

  const timeLogs = await prisma.timeLog.findMany({
    where: {
      id: { in: data.timeLogIds },
      billable: true,
      invoiced: false,
    },
  });

  if (timeLogs.length === 0) {
    throw new AppError('No valid unbilled time logs found for the selected IDs.', 400);
  }

  const hourlyRate = Number(project.hourlyRate ?? 0);

  const items = timeLogs.map((log) => ({
    timeLogId: log.id,
    description: log.notes ?? `Work log — ${log.workDate.toISOString().split('T')[0]}`,
    hours: Number(log.hours),
    rate: hourlyRate,
    amount: Number(log.hours) * hourlyRate,
  }));

  const totalAmount = items.reduce((sum, item) => sum + item.amount, 0);
  const invoiceNumber = await generateInvoiceNumber();

  const invoice = await prisma.$transaction(async (tx) => {
    const created = await tx.invoice.create({
      data: {
        invoiceNumber,
        clientId: data.clientId,
        projectId: data.projectId,
        status: 'DRAFT',
        totalAmount,
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        notes: data.notes,
        items: { create: items },
      },
      include: invoiceInclude,
    });

    await tx.timeLog.updateMany({
      where: { id: { in: timeLogs.map((l) => l.id) } },
      data: { invoiced: true },
    });

    return created;
  });

  return invoice;
};

export const updateInvoice = async (id: string, data: UpdateInvoiceInput) => {
  await getInvoiceById(id);
  return prisma.invoice.update({
    where: { id },
    data: {
      notes: data.notes,
      dueDate: data.dueDate !== undefined ? (data.dueDate ? new Date(data.dueDate) : null) : undefined,
    },
    include: invoiceInclude,
  });
};

export const updateInvoiceStatus = async (id: string, status: InvoiceStatus) => {
  await getInvoiceById(id);
  return prisma.invoice.update({
    where: { id },
    data: { status },
    include: invoiceInclude,
  });
};

export const deleteInvoice = async (id: string) => {
  const invoice = await getInvoiceById(id);

  if (invoice.status === 'PAID') {
    throw new AppError('Cannot delete a paid invoice.', 400);
  }

  // Un-invoice associated time logs
  await prisma.$transaction(async (tx) => {
    const timeLogIds = invoice.items
      .filter((item) => item.timeLogId)
      .map((item) => item.timeLogId as string);

    if (timeLogIds.length > 0) {
      await tx.timeLog.updateMany({
        where: { id: { in: timeLogIds } },
        data: { invoiced: false },
      });
    }

    await tx.invoice.delete({ where: { id } });
  });
};

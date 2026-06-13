import { Request, Response } from 'express';
import { InvoiceStatus } from '@prisma/client';
import * as invoiceService from '../services/invoice.service';
import { createAuditLog } from '../utils/audit';

export const getInvoices = async (req: Request, res: Response): Promise<void> => {
  const { clientId, projectId, status } = req.query;
  const invoices = await invoiceService.getAllInvoices({
    clientId: clientId as string | undefined,
    projectId: projectId as string | undefined,
    status: status as InvoiceStatus | undefined,
  });
  res.json(invoices);
};

export const getInvoice = async (req: Request, res: Response): Promise<void> => {
  const invoice = await invoiceService.getInvoiceById(req.params.id);
  res.json(invoice);
};

export const createInvoice = async (req: Request, res: Response): Promise<void> => {
  const invoice = await invoiceService.createInvoice(req.body);
  await createAuditLog({
    userId: req.user?.userId,
    action: 'CREATE',
    entity: 'INVOICE',
    entityId: invoice.id,
    details: { invoiceNumber: invoice.invoiceNumber, totalAmount: invoice.totalAmount },
  });
  res.status(201).json(invoice);
};

export const updateInvoice = async (req: Request, res: Response): Promise<void> => {
  const invoice = await invoiceService.updateInvoice(req.params.id, req.body);
  res.json(invoice);
};

export const updateInvoiceStatus = async (req: Request, res: Response): Promise<void> => {
  const { status } = req.body;
  const invoice = await invoiceService.updateInvoiceStatus(req.params.id, status);
  await createAuditLog({
    userId: req.user?.userId,
    action: 'UPDATE_STATUS',
    entity: 'INVOICE',
    entityId: invoice.id,
    details: { invoiceNumber: invoice.invoiceNumber, newStatus: status },
  });
  res.json(invoice);
};

export const deleteInvoice = async (req: Request, res: Response): Promise<void> => {
  await invoiceService.deleteInvoice(req.params.id);
  await createAuditLog({
    userId: req.user?.userId,
    action: 'DELETE',
    entity: 'INVOICE',
    entityId: req.params.id,
  });
  res.status(204).send();
};

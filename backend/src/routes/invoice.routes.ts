import { Router } from 'express';
import {
  getInvoices,
  getInvoice,
  createInvoice,
  updateInvoice,
  updateInvoiceStatus,
  deleteInvoice,
} from '../controllers/invoice.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  createInvoiceSchema,
  updateInvoiceSchema,
  updateInvoiceStatusSchema,
} from '../validators/invoice.validator';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Invoices
 *   description: Invoice management
 */

router.use(authenticate);

router.get('/', getInvoices);
router.post('/', validate(createInvoiceSchema), createInvoice);
router.get('/:id', getInvoice);
router.put('/:id', validate(updateInvoiceSchema), updateInvoice);
router.patch('/:id/status', validate(updateInvoiceStatusSchema), updateInvoiceStatus);
router.delete('/:id', deleteInvoice);

export default router;

import { Router } from 'express';
import {
  getClients,
  getClient,
  createClient,
  updateClient,
  deleteClient,
} from '../controllers/client.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { createClientSchema, updateClientSchema } from '../validators/client.validator';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Clients
 *   description: Client management
 */

router.use(authenticate);

/**
 * @swagger
 * /api/clients:
 *   get:
 *     summary: Get all clients
 *     tags: [Clients]
 *     responses:
 *       200:
 *         description: List of clients
 *   post:
 *     summary: Create a new client
 *     tags: [Clients]
 *     responses:
 *       201:
 *         description: Client created
 */
router.get('/', getClients);
router.post('/', validate(createClientSchema), createClient);

/**
 * @swagger
 * /api/clients/{id}:
 *   get:
 *     summary: Get a client by ID
 *     tags: [Clients]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *   put:
 *     summary: Update a client
 *     tags: [Clients]
 *   delete:
 *     summary: Delete a client
 *     tags: [Clients]
 */
router.get('/:id', getClient);
router.put('/:id', validate(updateClientSchema), updateClient);
router.delete('/:id', deleteClient);

export default router;

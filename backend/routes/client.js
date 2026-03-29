import express from 'express';
import { registerClient, getClients, getClientById, getClientByPhone, updateClient } from '../controllers/clientController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.post('/', registerClient);
router.get('/', getClients);
router.get('/phone/:phone', getClientByPhone);
router.get('/:id', getClientById);
router.put('/:id', updateClient);

export default router;

import express from 'express';
import { createBill, getBills, getBillById, getClientBills, recordPayment, deleteBill, getBillSummary } from '../controllers/billController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.post('/', createBill);
router.get('/', getBills);
router.get('/summary', getBillSummary);
router.get('/client/:clientId', getClientBills);
router.get('/:id', getBillById);
router.post('/:id/payment', recordPayment);
router.delete('/:id', deleteBill);

export default router;

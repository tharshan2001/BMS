import express from 'express';
import { createPhotoIncome, getPhotoIncomes, getPhotoIncomeById, recordPayment, deletePhotoIncome } from '../controllers/photoIncomeController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.post('/', createPhotoIncome);
router.get('/', getPhotoIncomes);
router.get('/:id', getPhotoIncomeById);
router.post('/:id/payment', recordPayment);
router.delete('/:id', deletePhotoIncome);

export default router;

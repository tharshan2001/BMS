import express from 'express';
import { createProductSale, getProductSales, getProductSaleById, recordPayment, deleteProductSale } from '../controllers/productSaleController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.post('/', createProductSale);
router.get('/', getProductSales);
router.get('/:id', getProductSaleById);
router.post('/:id/payment', recordPayment);
router.delete('/:id', deleteProductSale);

export default router;

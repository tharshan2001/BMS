import express from 'express';
import { createLedgerEntry, getLedgerEntries, getLedgerEntryById, updateLedgerEntry, deleteLedgerEntry, getLedgerSummary, createExpense } from '../controllers/ledgerController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.post('/', createLedgerEntry);
router.post('/expense', createExpense);
router.get('/', getLedgerEntries);
router.get('/summary', getLedgerSummary);
router.get('/:id', getLedgerEntryById);
router.put('/:id', updateLedgerEntry);
router.delete('/:id', deleteLedgerEntry);

export default router;

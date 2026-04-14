import LedgerEntry from '../models/LedgerEntry.js';
import { logAction, LOG_ACTIONS } from '../utils/logger.js';

export const createLedgerEntry = async (req, res) => {
    try {
        const { description, type, category, amount, date, reference, notes } = req.body;

        const ledgerEntry = await LedgerEntry.create({
            description,
            type,
            category,
            amount,
            date: date || new Date(),
            reference,
            notes,
            createdBy: req.user.id
        });

        await logAction(
            LOG_ACTIONS.CREATE_LEDGER,
            `Ledger entry created: ${type} - ${description} (Rs.${amount})`,
            req.user,
            'ledger',
            ledgerEntry._id,
            amount,
            { description, type, category, amount }
        );

        res.status(201).json(ledgerEntry);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getLedgerEntries = async (req, res) => {
    try {
        const { type, category, startDate, endDate } = req.query;
        const query = {};

        if (type) query.type = type;
        if (category) query.category = category;
        if (startDate || endDate) {
            query.date = {};
            if (startDate) query.date.$gte = new Date(startDate);
            if (endDate) query.date.$lte = new Date(endDate);
        }

        const ledgerEntries = await LedgerEntry.find(query)
            .populate('createdBy', 'firstName secondName')
            .sort({ date: -1 });

        res.json(ledgerEntries);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getLedgerEntryById = async (req, res) => {
    try {
        const ledgerEntry = await LedgerEntry.findById(req.params.id)
            .populate('createdBy', 'firstName secondName');
        if (!ledgerEntry) {
            return res.status(404).json({ message: 'Not found' });
        }
        res.json(ledgerEntry);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateLedgerEntry = async (req, res) => {
    try {
        const { description, type, category, amount, date, reference, notes } = req.body;

        const previousEntry = await LedgerEntry.findById(req.params.id);

        const ledgerEntry = await LedgerEntry.findByIdAndUpdate(
            req.params.id,
            { description, type, category, amount, date, reference, notes },
            { new: true, runValidators: true }
        );

        if (!ledgerEntry) {
            return res.status(404).json({ message: 'Not found' });
        }

        await logAction(
            LOG_ACTIONS.UPDATE_LEDGER,
            `Ledger entry updated: ${description} (Rs.${amount})`,
            req.user,
            'ledger',
            ledgerEntry._id,
            amount,
            { previous: previousEntry, updated: ledgerEntry }
        );

        res.json(ledgerEntry);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteLedgerEntry = async (req, res) => {
    try {
        const ledgerEntry = await LedgerEntry.findByIdAndDelete(req.params.id);
        if (!ledgerEntry) {
            return res.status(404).json({ message: 'Not found' });
        }

        await logAction(
            LOG_ACTIONS.DELETE_LEDGER,
            `Ledger entry deleted: ${ledgerEntry.description} (Rs.${ledgerEntry.amount})`,
            req.user,
            'ledger',
            ledgerEntry._id,
            ledgerEntry.amount,
            { deletedData: ledgerEntry }
        );

        res.json({ message: 'Deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getLedgerSummary = async (req, res) => {
    try {
        const result = await LedgerEntry.aggregate([
            {
                $group: {
                    _id: '$type',
                    total: { $sum: '$amount' },
                    count: { $sum: 1 }
                }
            }
        ]);

        const summary = {
            totalIncome: 0,
            totalExpense: 0,
            netBalance: 0
        };

        result.forEach(item => {
            if (item._id === 'income') summary.totalIncome = item.total;
            if (item._id === 'expense') summary.totalExpense = item.total;
        });

        summary.netBalance = summary.totalIncome - summary.totalExpense;

        res.json(summary);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createExpense = async (req, res) => {
    try {
        const { description, category, amount, notes } = req.body;

        if (!description || !category || !amount) {
            return res.status(400).json({ message: 'Description, category, and amount are required' });
        }

        const expense = await LedgerEntry.create({
            description,
            type: 'expense',
            category,
            amount,
            date: new Date(),
            notes,
            createdBy: req.user.id
        });

        await logAction(
            LOG_ACTIONS.CREATE_LEDGER,
            `Expense created: ${description} - ${category} (Rs.${amount})`,
            req.user,
            'ledger',
            expense._id,
            amount,
            { description, category, amount }
        );

        res.status(201).json(expense);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

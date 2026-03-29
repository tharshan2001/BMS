import PhotoIncome from '../models/PhotoIncome.js';
import LedgerEntry from '../models/LedgerEntry.js';
import { logAction, LOG_ACTIONS } from '../utils/logger.js';

export const createPhotoIncome = async (req, res) => {
    try {
        const { customerName, customerPhone, photoType, size, quantity, unitPrice, advance } = req.body;

        const totalAmount = quantity * unitPrice;
        const paidAmount = advance || 0;
        const balance = totalAmount - paidAmount;

        let status = 'pending';
        if (balance === 0) status = 'paid';
        else if (paidAmount > 0) status = 'partial';

        const photoIncome = await PhotoIncome.create({
            customerName,
            customerPhone,
            photoType,
            size,
            quantity,
            unitPrice,
            totalAmount,
            advance: paidAmount,
            balance,
            status,
            createdBy: req.user.id
        });

        if (paidAmount > 0) {
            await LedgerEntry.create({
                description: `Photo: ${photoType} - ${customerName}`,
                type: 'income',
                category: 'Photo Income',
                amount: paidAmount,
                date: new Date(),
                reference: `PHOTO-${photoIncome._id}`,
                createdBy: req.user.id
            });
        }

        await logAction(
            LOG_ACTIONS.CREATE_PHOTO_INCOME,
            `Photo income created: ${photoType} - ${customerName} (Rs.${totalAmount})`,
            req.user,
            'photo_income',
            photoIncome._id,
            totalAmount,
            { totalAmount, advance: paidAmount, balance, status }
        );

        res.status(201).json(photoIncome);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getPhotoIncomes = async (req, res) => {
    try {
        const photoIncomes = await PhotoIncome.find()
            .populate('createdBy', 'firstName secondName')
            .sort({ createdAt: -1 });
        res.json(photoIncomes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getPhotoIncomeById = async (req, res) => {
    try {
        const photoIncome = await PhotoIncome.findById(req.params.id)
            .populate('createdBy', 'firstName secondName');
        if (!photoIncome) {
            return res.status(404).json({ message: 'Not found' });
        }
        res.json(photoIncome);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const recordPayment = async (req, res) => {
    try {
        const { amount } = req.body;
        const photoIncome = await PhotoIncome.findById(req.params.id);

        if (!photoIncome) {
            return res.status(404).json({ message: 'Not found' });
        }

        const previousAdvance = photoIncome.advance;
        photoIncome.advance += amount;
        photoIncome.balance = photoIncome.totalAmount - photoIncome.advance;

        if (photoIncome.balance === 0) photoIncome.status = 'paid';
        else photoIncome.status = 'partial';

        await photoIncome.save();

        await LedgerEntry.create({
            description: `Photo: ${photoIncome.photoType} - ${photoIncome.customerName} - Payment`,
            type: 'income',
            category: 'Photo Income',
            amount: amount,
            date: new Date(),
            reference: `PHOTO-${photoIncome._id}`,
            createdBy: req.user.id
        });

        await logAction(
            LOG_ACTIONS.RECORD_PAYMENT,
            `Payment recorded for photo income: ${photoIncome.photoType} - ${photoIncome.customerName} (Rs.${amount})`,
            req.user,
            'photo_income',
            photoIncome._id,
            amount,
            { amount, previousAdvance, newAdvance: photoIncome.advance, newBalance: photoIncome.balance }
        );

        res.json(photoIncome);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deletePhotoIncome = async (req, res) => {
    try {
        const photoIncome = await PhotoIncome.findByIdAndDelete(req.params.id);
        if (!photoIncome) {
            return res.status(404).json({ message: 'Not found' });
        }

        await LedgerEntry.deleteMany({ reference: `PHOTO-${req.params.id}` });

        await logAction(
            LOG_ACTIONS.DELETE_PHOTO_INCOME,
            `Photo income deleted: ${photoIncome.photoType} - ${photoIncome.customerName} (Rs.${photoIncome.totalAmount})`,
            req.user,
            'photo_income',
            photoIncome._id,
            photoIncome.totalAmount,
            { deletedData: photoIncome }
        );

        res.json({ message: 'Deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

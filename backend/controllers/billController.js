import Bill from '../models/Bill.js';
import Client from '../models/Client.js';
import LedgerEntry from '../models/LedgerEntry.js';
import ProductSale from '../models/ProductSale.js';
import PhotoIncome from '../models/PhotoIncome.js';
import { logAction, LOG_ACTIONS } from '../utils/logger.js';

export const createBill = async (req, res) => {
    try {
        const { clientPhone, clientName, items, advance, category } = req.body;

        if (!clientPhone) {
            return res.status(400).json({ message: 'Phone number is required' });
        }

        if (!clientName) {
            return res.status(400).json({ message: 'Client name is required' });
        }

        let client = await Client.findOne({ phone: clientPhone });
        
        if (!client) {
            client = await Client.create({ 
                phone: clientPhone, 
                name: clientName 
            });
        }

        const totalAmount = items.reduce((sum, item) => sum + item.total, 0);
        const paidAmount = advance || 0;
        const balance = totalAmount - paidAmount;

        let status = 'pending';
        if (balance === 0) status = 'paid';
        else if (paidAmount > 0) status = 'partial';

        const billCategory = category || 'product';
        const categoryLabel = billCategory === 'photo' ? 'Photo Income' : 'Product Income';

        const bill = new Bill({
            client: client._id,
            clientName: client.name,
            clientPhone: client.phone,
            category: billCategory,
            items,
            totalAmount,
            advance: paidAmount,
            balance,
            status
        });

        await bill.save();

        // Create corresponding entry in ProductSale or PhotoIncome
        if (billCategory === 'photo') {
            for (const item of items) {
                await PhotoIncome.create({
                    customerName: client.name,
                    customerPhone: client.phone,
                    photoType: item.description || 'other',
                    quantity: item.quantity,
                    unitPrice: item.amount,
                    totalAmount: item.total,
                    advance: paidAmount > 0 ? paidAmount : 0,
                    balance: item.total - (paidAmount > 0 ? paidAmount : 0),
                    status: paidAmount > 0 ? (paidAmount >= item.total ? 'paid' : 'partial') : 'pending',
                    bill: bill._id,
                    createdBy: req.user.id
                });
            }
        } else {
            for (const item of items) {
                await ProductSale.create({
                    productName: item.description,
                    quantity: item.quantity,
                    unitPrice: item.amount,
                    totalAmount: item.total,
                    advance: paidAmount > 0 ? paidAmount : 0,
                    balance: item.total - (paidAmount > 0 ? paidAmount : 0),
                    status: paidAmount > 0 ? (paidAmount >= item.total ? 'paid' : 'partial') : 'pending',
                    bill: bill._id,
                    createdBy: req.user.id
                });
            }
        }

        if (paidAmount > 0) {
            await LedgerEntry.create({
                description: `Bill #${bill.billNumber} - ${client.name} (${billCategory})`,
                type: 'income',
                category: categoryLabel,
                amount: paidAmount,
                date: new Date(),
                reference: `BILL-${bill._id}`,
                createdBy: req.user.id
            });
        }

        await logAction(
            LOG_ACTIONS.CREATE_BILL,
            `Bill created: ${bill.billNumber} - ${client.name} (Rs.${totalAmount}) [${billCategory}]`,
            req.user,
            'bill',
            bill._id,
            totalAmount,
            { billNumber: bill.billNumber, category: billCategory, items, totalAmount, advance: paidAmount, balance, status }
        );

        res.status(201).json(bill);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getBills = async (req, res) => {
    try {
        const { status, startDate, endDate, clientId, category } = req.query;
        const query = {};

        if (status) query.status = status;
        if (clientId) query.client = clientId;
        if (category) query.category = category;
        if (startDate || endDate) {
            query.createdAt = {};
            if (startDate) query.createdAt.$gte = new Date(startDate);
            if (endDate) query.createdAt.$lte = new Date(endDate);
        }

        const bills = await Bill.find(query)
            .populate('client')
            .sort({ createdAt: -1 });
        res.json(bills);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getClientBills = async (req, res) => {
    try {
        const bills = await Bill.find({ client: req.params.clientId })
            .sort({ createdAt: -1 });
        res.json(bills);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getBillById = async (req, res) => {
    try {
        const bill = await Bill.findById(req.params.id);
        if (!bill) {
            return res.status(404).json({ message: 'Bill not found' });
        }
        res.json(bill);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const recordPayment = async (req, res) => {
    try {
        const { amount } = req.body;
        const bill = await Bill.findById(req.params.id);

        if (!bill) {
            return res.status(404).json({ message: 'Bill not found' });
        }

        bill.advance += amount;
        bill.balance = bill.totalAmount - bill.advance;

        if (bill.balance === 0) bill.status = 'paid';
        else bill.status = 'partial';

        await bill.save();

        const categoryLabel = bill.category === 'photo' ? 'Photo Income' : 'Product Income';

        await LedgerEntry.create({
            description: `Bill #${bill.billNumber} - ${bill.clientName} - Payment (${bill.category})`,
            type: 'income',
            category: categoryLabel,
            amount: amount,
            date: new Date(),
            reference: `BILL-${bill._id}`,
            createdBy: req.user.id
        });

        await logAction(
            LOG_ACTIONS.RECORD_PAYMENT,
            `Bill payment: #${bill.billNumber} - Rs.${amount} [${bill.category}]`,
            req.user,
            'bill',
            bill._id,
            amount,
            { billNumber: bill.billNumber, category: bill.category, amount, previousAdvance: bill.advance - amount, newAdvance: bill.advance, newBalance: bill.balance }
        );

        res.json(bill);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteBill = async (req, res) => {
    try {
        const bill = await Bill.findById(req.params.id);
        if (!bill) {
            return res.status(404).json({ message: 'Bill not found' });
        }

        // Delete related ProductSale or PhotoIncome entries
        await ProductSale.deleteMany({ bill: bill._id });
        await PhotoIncome.deleteMany({ bill: bill._id });

        await Bill.findByIdAndDelete(req.params.id);
        await LedgerEntry.deleteMany({ reference: `BILL-${req.params.id}` });

        await logAction(
            LOG_ACTIONS.DELETE_BILL,
            `Bill deleted: ${bill.billNumber} - ${bill.clientName} (Rs.${bill.totalAmount}) [${bill.category}]`,
            req.user,
            'bill',
            bill._id,
            bill.totalAmount,
            { deletedData: bill }
        );

        res.json({ message: 'Deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getBillSummary = async (req, res) => {
    try {
        const { category } = req.query;
        const matchStage = category ? { category } : {};

        const statusResult = await Bill.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 },
                    total: { $sum: '$totalAmount' },
                    collected: { $sum: '$advance' }
                }
            }
        ]);

        const categoryResult = await Bill.aggregate([
            { $match: {} },
            {
                $group: {
                    _id: '$category',
                    count: { $sum: 1 },
                    total: { $sum: '$totalAmount' },
                    collected: { $sum: '$advance' }
                }
            }
        ]);

        const summary = {
            totalBills: 0,
            totalAmount: 0,
            totalCollected: 0,
            totalBalance: 0,
            pending: { count: 0, amount: 0 },
            partial: { count: 0, amount: 0 },
            paid: { count: 0, amount: 0 },
            byCategory: {
                product: { count: 0, amount: 0, collected: 0 },
                photo: { count: 0, amount: 0, collected: 0 }
            }
        };

        statusResult.forEach(item => {
            summary.totalBills += item.count;
            summary.totalAmount += item.total;
            summary.totalCollected += item.collected;
            if (item._id === 'pending') {
                summary.pending.count = item.count;
                summary.pending.amount = item.total;
            }
            if (item._id === 'partial') {
                summary.partial.count = item.count;
                summary.partial.amount = item.total;
            }
            if (item._id === 'paid') {
                summary.paid.count = item.count;
                summary.paid.amount = item.total;
            }
        });

        categoryResult.forEach(item => {
            if (item._id === 'product' || item._id === 'photo') {
                summary.byCategory[item._id] = {
                    count: item.count,
                    amount: item.total,
                    collected: item.collected
                };
            }
        });

        summary.totalBalance = summary.totalAmount - summary.totalCollected;

        res.json(summary);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

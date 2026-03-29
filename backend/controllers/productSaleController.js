import ProductSale from '../models/ProductSale.js';
import LedgerEntry from '../models/LedgerEntry.js';
import { logAction, LOG_ACTIONS } from '../utils/logger.js';

export const createProductSale = async (req, res) => {
    try {
        const { productName, productCode, quantity, unitPrice, advance } = req.body;

        const totalAmount = quantity * unitPrice;
        const paidAmount = advance || 0;
        const balance = totalAmount - paidAmount;

        let status = 'pending';
        if (balance === 0) status = 'paid';
        else if (paidAmount > 0) status = 'partial';

        const productSale = await ProductSale.create({
            productName,
            productCode,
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
                description: `Sale: ${productName}`,
                type: 'income',
                category: 'Product Sale',
                amount: paidAmount,
                date: new Date(),
                reference: `PRODUCT-${productSale._id}`,
                createdBy: req.user.id
            });
        }

        await logAction(
            LOG_ACTIONS.CREATE_PRODUCT_SALE,
            `Product sale created: ${productName} (Rs.${totalAmount})`,
            req.user,
            'product_sale',
            productSale._id,
            totalAmount,
            { totalAmount, advance: paidAmount, balance, status }
        );

        res.status(201).json(productSale);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getProductSales = async (req, res) => {
    try {
        const productSales = await ProductSale.find()
            .populate('createdBy', 'firstName secondName')
            .sort({ createdAt: -1 });
        res.json(productSales);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getProductSaleById = async (req, res) => {
    try {
        const productSale = await ProductSale.findById(req.params.id)
            .populate('createdBy', 'firstName secondName');
        if (!productSale) {
            return res.status(404).json({ message: 'Not found' });
        }
        res.json(productSale);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const recordPayment = async (req, res) => {
    try {
        const { amount } = req.body;
        const productSale = await ProductSale.findById(req.params.id);

        if (!productSale) {
            return res.status(404).json({ message: 'Not found' });
        }

        const previousAdvance = productSale.advance;
        productSale.advance += amount;
        productSale.balance = productSale.totalAmount - productSale.advance;

        if (productSale.balance === 0) productSale.status = 'paid';
        else productSale.status = 'partial';

        await productSale.save();

        await LedgerEntry.create({
            description: `Sale: ${productSale.productName} - Payment`,
            type: 'income',
            category: 'Product Sale',
            amount: amount,
            date: new Date(),
            reference: `PRODUCT-${productSale._id}`,
            createdBy: req.user.id
        });

        await logAction(
            LOG_ACTIONS.RECORD_PAYMENT,
            `Payment recorded for product sale: ${productSale.productName} (Rs.${amount})`,
            req.user,
            'product_sale',
            productSale._id,
            amount,
            { amount, previousAdvance, newAdvance: productSale.advance, newBalance: productSale.balance }
        );

        res.json(productSale);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteProductSale = async (req, res) => {
    try {
        const productSale = await ProductSale.findByIdAndDelete(req.params.id);
        if (!productSale) {
            return res.status(404).json({ message: 'Not found' });
        }

        await LedgerEntry.deleteMany({ reference: `PRODUCT-${req.params.id}` });

        await logAction(
            LOG_ACTIONS.DELETE_PRODUCT_SALE,
            `Product sale deleted: ${productSale.productName} (Rs.${productSale.totalAmount})`,
            req.user,
            'product_sale',
            productSale._id,
            productSale.totalAmount,
            { deletedData: productSale }
        );

        res.json({ message: 'Deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

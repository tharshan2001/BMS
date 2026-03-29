import Log from '../models/Log.js';

export const logAction = async (action, description, user, entityType = null, entityId = null, amount = null, details = null, ipAddress = null) => {
    try {
        await Log.create({
            action,
            description,
            userId: user?._id || user,
            userName: user?.firstName && user?.secondName 
                ? `${user.firstName} ${user.secondName}` 
                : user?.username || 'System',
            entityType,
            entityId,
            amount,
            details,
            ipAddress
        });
    } catch (error) {
        console.error('Logging error:', error.message);
    }
};

export const LOG_ACTIONS = {
    LOGIN: 'login',
    LOGOUT: 'logout',
    CREATE_BILL: 'create_bill',
    UPDATE_BILL: 'update_bill',
    DELETE_BILL: 'delete_bill',
    CREATE_PHOTO_INCOME: 'create_photo_income',
    CREATE_PRODUCT_SALE: 'create_product_sale',
    CREATE_LEDGER: 'create_ledger',
    UPDATE_LEDGER: 'update_ledger',
    DELETE_PHOTO_INCOME: 'delete_photo_income',
    DELETE_PRODUCT_SALE: 'delete_product_sale',
    DELETE_LEDGER: 'delete_ledger',
    RECORD_PAYMENT: 'record_payment'
};

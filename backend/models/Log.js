import mongoose from 'mongoose';

const logSchema = new mongoose.Schema({
    action: {
        type: String,
        required: true,
        enum: ['login', 'logout', 'create_photo_income', 'create_product_sale', 'create_ledger', 'update_ledger', 'delete_photo_income', 'delete_product_sale', 'delete_ledger', 'record_payment']
    },
    description: {
        type: String,
        required: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    userName: {
        type: String
    },
    entityType: {
        type: String,
        enum: ['photo_income', 'product_sale', 'ledger', 'user', null]
    },
    entityId: {
        type: mongoose.Schema.Types.ObjectId
    },
    amount: {
        type: Number
    },
    details: {
        type: mongoose.Schema.Types.Mixed
    },
    ipAddress: {
        type: String
    }
}, {
    timestamps: true
});

const Log = mongoose.model('Log', logSchema);

export default Log;

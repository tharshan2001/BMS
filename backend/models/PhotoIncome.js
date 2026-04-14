import mongoose from 'mongoose';

const photoIncomeSchema = new mongoose.Schema({
    customerName: {
        type: String,
        required: true,
        trim: true
    },
    customerPhone: {
        type: String,
        trim: true
    },
    photoType: {
        type: String,
        enum: ['passport', 'visa', 'nic', 'driving_license', 'printing', 'enlargement', 'other'],
        required: true
    },
    size: {
        type: String,
        trim: true
    },
    quantity: {
        type: Number,
        default: 1,
        min: 1
    },
    unitPrice: {
        type: Number,
        required: true,
        min: 0
    },
    totalAmount: {
        type: Number,
        required: true
    },
    advance: {
        type: Number,
        default: 0,
        min: 0
    },
    balance: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'partial', 'paid'],
        default: 'pending'
    },
    bill: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Bill'
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

const PhotoIncome = mongoose.model('PhotoIncome', photoIncomeSchema);

export default PhotoIncome;

import mongoose from 'mongoose';

const billItemSchema = new mongoose.Schema({
    description: {
        type: String,
        required: true,
        trim: true
    },
    quantity: {
        type: Number,
        required: true,
        min: 1
    },
    amount: {
        type: Number,
        required: true,
        min: 0
    },
    total: {
        type: Number,
        required: true
    }
});

const billSchema = new mongoose.Schema({
    billNumber: {
        type: String,
        unique: true
    },
    client: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Client',
        required: true
    },
    clientName: {
        type: String,
        required: true,
        trim: true
    },
    clientPhone: {
        type: String,
        trim: true
    },
    category: {
        type: String,
        enum: ['product', 'photo'],
        required: true,
        default: 'product'
    },
    items: [billItemSchema],
    totalAmount: {
        type: Number,
        required: true
    },
    advance: {
        type: Number,
        default: 0
    },
    balance: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'partial', 'paid'],
        default: 'pending'
    }
}, {
    timestamps: true
});

billSchema.pre('save', async function (next) {
    if (!this.billNumber) {
        const count = await mongoose.model('Bill').countDocuments();
        this.billNumber = `BILL-${String(count + 1).padStart(6, '0')}`;
    }
    next();
});

const Bill = mongoose.model('Bill', billSchema);

export default Bill;

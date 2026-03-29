import mongoose from 'mongoose';

const clientSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    phone: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    email: {
        type: String,
        trim: true,
        lowercase: true
    },
    dob: {
        type: Date
    }
}, {
    timestamps: true
});

const Client = mongoose.model('Client', clientSchema);

export default Client;

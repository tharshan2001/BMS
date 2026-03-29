import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';

const seedAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const existingAdmin = await User.findOne({ role: 'admin' });

        if (existingAdmin) {
            console.log('Admin already exists');
            return;
        }

        const user = new User({
            username: 'admin',
            firstName: 'Admin',
            secondName: 'User',
            email: 'admin@bms.com',
            password: 'admin123',
            role: 'admin',
            isActive: true
        });

        await user.save(); // ensures pre-save runs

        console.log('Admin created');
    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected');
    }
};

seedAdmin();
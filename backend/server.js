import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import connectDB from './config/db.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/user.js';
import clientRoutes from './routes/client.js';
import billRoutes from './routes/bill.js';
import ledgerRoutes from './routes/ledger.js';

const app = express();

connectDB();

app.use(cors({
    origin: ['http://localhost:5173','http://localhost:4173'],
    credentials: true
}));
app.use(express.json());
app.use(cookieParser());

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/bills', billRoutes);
app.use('/api/ledger', ledgerRoutes);

app.get('/', (req, res) => {
    res.send('API is running');
});

const PORT = process.env.PORT;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

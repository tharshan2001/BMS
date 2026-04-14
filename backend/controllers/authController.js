import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { logAction, LOG_ACTIONS } from '../utils/logger.js';

const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, {
        expiresIn: '7d'
    });
};

export const login = async (req, res) => {
    try {
        const { username, password } = req.body;
        console.log('Login attempt:', { username });

        const user = await User.findOne({
            $or: [
                { username: username },
                { email: username }
            ]
        });
        console.log('User found:', user ? `Yes (${user.username})` : 'No');

        if (!user) {
            console.log('Login failed: User not found');
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        console.log('Comparing passwords...');
        const isMatch = await user.matchPassword(password);
        console.log('Password match:', isMatch);

        if (!isMatch) {
            console.log('Login failed: Password mismatch');
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        if (!user.isActive) {
            console.log('Login failed: Account deactivated');
            return res.status(403).json({ message: 'Account is deactivated' });
        }

        const token = generateToken(user._id, user.role);

        res.cookie('token', token, {
            httpOnly: true,
            secure: false,
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        await logAction(LOG_ACTIONS.LOGIN, `User logged in: ${username}`, user);

        console.log('Login successful:', user.username);
        res.json({
            user: {
                id: user._id,
                username: user.username,
                firstName: user.firstName,
                secondName: user.secondName,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

export const logout = async (req, res) => {
    const user = await User.findById(req.user.id);
    await logAction(LOG_ACTIONS.LOGOUT, `User logged out: ${user?.username}`, user);

    res.cookie('token', '', {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        expires: new Date(0)
    });
    res.json({ message: 'Logged out' });
};

export const getMe = async (req, res) => {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
};

import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
    const token = req.cookies.token;
    console.log('[Auth] Token exists:', !!token);

    if (!token) {
        console.log('[Auth] No token provided');
        return res.status(401).json({ message: 'Not authorized' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        console.log('[Auth] Decoded:', decoded);
        
        if (!decoded.role) {
            console.log('[Auth] No role in token, fetching from DB');
            const user = await User.findById(decoded.id).select('role');
            if (user) {
                decoded.role = user.role;
            }
        }
        
        req.user = decoded;
        next();
    } catch (error) {
        console.log('[Auth] Token verification failed:', error.message);
        res.status(401).json({ message: 'Not authorized' });
    }
};

export const authorize = (...roles) => {
    return (req, res, next) => {
        console.log('[Auth] Checking role:', req.user?.role, 'against:', roles);
        if (!req.user?.role || !roles.includes(req.user.role)) {
            console.log('[Auth] Forbidden - role not allowed');
            return res.status(403).json({ message: 'Forbidden' });
        }
        next();
    };
};

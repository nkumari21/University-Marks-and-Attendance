// middleware/auth.js - CORRECTED VERSION
const jwt = require('jsonwebtoken');
const User = require('../models/User');

module.exports = async (req, res, next) => {
    let token;

    // Check Authorization header first
    const authHeader = req.header('Authorization') || '';
    if (authHeader.startsWith('Bearer ')) {
        token = authHeader.substring(7);
    }
    // Check query parameter (for file preview in new tab)
    else if (req.query.token) {
        token = req.query.token;
    }

    if (!token) {
        console.log("❌ No token found in request");
        return res.status(401).json({ message: 'No token, authorization denied' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = await User.findById(decoded.id).select('-password');

        if (!req.user) {
            console.log("❌ User not found for token");
            return res.status(401).json({ message: 'User not found' });
        }

        console.log(`✅ Authenticated user: ${req.user.email} (${req.user.role})`);
        next();
    } catch (err) {
        console.error("❌ Token verification failed:", err.message);
        return res.status(401).json({ message: 'Token is not valid' }); // FIXED: was 40) instead of 401
    }
};
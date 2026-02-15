const jwt = require('jsonwebtoken');
const Citizen = require('../models/Citizen');
const Admin = require('../models/Admin');
const SuperAdmin = require('../models/SuperAdmin');

// Protect routes
exports.protect = async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        // Set token from Bearer token in header
        token = req.headers.authorization.split(' ')[1];
    }
    // Set token from cookie
    else if (req.cookies && req.cookies.token) {
        token = req.cookies.token;
    }

    // Make sure token exists
    if (!token) {
        return res.status(401).json({ success: false, message: 'Not authorized to access this route' });
    }

    try {
        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Find user in collections based on decoded role
        if (decoded.role === 'citizen') {
            req.user = await Citizen.findById(decoded.id);
        } else if (decoded.role === 'admin') {
            req.user = await Admin.findById(decoded.id);
        } else if (decoded.role === 'superadmin') {
            req.user = await SuperAdmin.findById(decoded.id);
        }

        if (!req.user) {
            return res.status(401).json({ success: false, message: 'Not authorized to access this route' });
        }

        next();
    } catch (err) {
        return res.status(401).json({ success: false, message: 'Not authorized to access this route' });
    }
};

// Grant access to specific roles
exports.authorize = (...roles) => {
    return (req, res, next) => {
        // Each model should have its role logic handled during token creation
        // For simplicity, we assume the user object has been attached to req by protect

        // We can infer the role from the collection name or a role property
        // In our case we know the role from the token decode phase

        // Let's add a simple check based on the model name or explicit role property if added
        const userRole = req.user.constructor.modelName.toLowerCase();

        if (!roles.includes(userRole)) {
            return res.status(403).json({
                success: false,
                message: `User role ${userRole} is not authorized to access this route`
            });
        }
        next();
    };
};

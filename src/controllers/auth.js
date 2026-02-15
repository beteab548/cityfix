const Citizen = require('../models/Citizen');
const Admin = require('../models/Admin');
const SuperAdmin = require('../models/SuperAdmin');
const crypto = require('crypto');

// @desc    Register citizen
// @route   POST /api/auth/citizen/register
// @access  Public
exports.registerCitizen = async (req, res, next) => {
    try {
        const { citizenId, name, phone, email, password, kebele } = req.body;

        // Create user
        const user = await Citizen.create({
            citizenId,
            name,
            phone,
            email,
            password,
            kebele
        });

        sendTokenResponse(user, 201, res);
    } catch (err) {
        next(err);
    }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // Validate email & password
        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Please provide an email and password' });
        }

        // Check for user in all collections
        let user = await Citizen.findOne({ email }).select('+password');
        let role = 'citizen';

        if (!user) {
            user = await Admin.findOne({ email }).select('+password');
            role = 'admin';
        }

        if (!user) {
            user = await SuperAdmin.findOne({ email }).select('+password');
            role = 'superadmin';
        }

        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        // Check if password matches
        const isMatch = await user.matchPassword(password);

        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        sendTokenResponse(user, 200, res);
    } catch (err) {
        next(err);
    }
};

// @desc    Get current logged in user
// @route   POST /api/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
    try {
        // user is already set in req by protect middleware
        res.status(200).json({
            success: true,
            data: req.user
        });
    } catch (err) {
        next(err);
    }
};

// @desc    Forgot password
// @route   POST /api/auth/forgotpassword
// @access  Public
exports.forgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;

        // Check in all collections
        let user = await Citizen.findOne({ email });
        if (!user) user = await Admin.findOne({ email });
        if (!user) user = await SuperAdmin.findOne({ email });

        if (!user) {
            return res.status(404).json({ success: false, message: 'There is no user with that email' });
        }

        // Get reset token
        const resetToken = user.getResetPasswordToken();

        await user.save({ validateBeforeSave: false });

        // In a real app, you would send an email here.
        // For now, we return the token in the response for development/demo purposes.
        const resetUrl = `${req.protocol}://${req.get('host')}/api/auth/resetpassword/${resetToken}`;

        res.status(200).json({
            success: true,
            message: 'Password reset token generated. In production, this would be sent via email.',
            resetUrl: resetUrl
        });
    } catch (err) {
        next(err);
    }
};

// @desc    Reset password
// @route   PUT /api/auth/resetpassword/:resettoken
// @access  Public
exports.resetPassword = async (req, res, next) => {
    try {
        // Get hashed token
        const resetPasswordToken = crypto
            .createHash('sha256')
            .update(req.params.resettoken)
            .digest('hex');

        // Check token and expiry in all collections
        const query = {
            resetPasswordToken,
            resetPasswordExpire: { $gt: Date.now() }
        };

        let user = await Citizen.findOne(query);
        if (!user) user = await Admin.findOne(query);
        if (!user) user = await SuperAdmin.findOne(query);

        if (!user) {
            return res.status(400).json({ success: false, message: 'Invalid token' });
        }

        // Set new password
        user.password = req.body.password;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;
        await user.save();

        sendTokenResponse(user, 200, res);
    } catch (err) {
        next(err);
    }
};

// Get token from model, create cookie and send response
const sendTokenResponse = (user, statusCode, res) => {
    // Create token
    const token = user.getSignedJwtToken();

    const options = {
        expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        httpOnly: true
    };

    if (process.env.NODE_ENV === 'production') {
        options.secure = true;
    }

    res
        .status(statusCode)
        .cookie('token', token, options)
        .json({
            success: true,
            token
        });
};

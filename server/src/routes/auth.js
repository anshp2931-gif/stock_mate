"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const mongoose_1 = __importDefault(require("mongoose"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const express_validator_1 = require("express-validator");
const User_1 = require("../models/User");
const Shop_1 = require("../models/Shop");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
function signAccess(id) {
    return jsonwebtoken_1.default.sign({ id }, process.env.JWT_SECRET || 'secret', {
        expiresIn: (process.env.JWT_EXPIRES_IN || '7d'),
    });
}
function signRefresh(id) {
    return jsonwebtoken_1.default.sign({ id }, process.env.REFRESH_TOKEN_SECRET || 'refresh_secret', {
        expiresIn: (process.env.REFRESH_TOKEN_EXPIRES_IN || '30d'),
    });
}
function sendTokens(user, statusCode, res) {
    const accessToken = signAccess(user._id.toString());
    const refreshToken = signRefresh(user._id.toString());
    res.status(statusCode).json({
        success: true,
        data: {
            user: user.toJSON(),
            accessToken,
            refreshToken,
        },
    });
}
// ── POST /auth/register ────────────────────────────────────────
router.post('/register', [
    (0, express_validator_1.body)('name').trim().notEmpty().withMessage('Name is required'),
    (0, express_validator_1.body)('email').isEmail().normalizeEmail().withMessage('Valid email required'),
    (0, express_validator_1.body)('password').isLength({ min: 6 }).withMessage('Password min 6 chars'),
    (0, express_validator_1.body)('shopId').optional(),
    (0, express_validator_1.body)('shopName').optional(),
    (0, express_validator_1.body)('role').optional().isIn(['admin', 'manager', 'staff']),
], async (req, res, next) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            res.status(422).json({ success: false, message: 'Validation error', errors: errors.mapped() });
            return;
        }
        const { name, email, password, shopId, shopName, role } = req.body;
        // Check if email already registered
        const existing = await User_1.User.findOne({ email });
        if (existing) {
            res.status(409).json({ success: false, message: 'Email already registered' });
            return;
        }
        let assignedShopId = shopId;
        if (!assignedShopId) {
            // Auto-create shop for new user registering
            const tempOwnerId = new mongoose_1.default.Types.ObjectId();
            const newShop = await Shop_1.Shop.create({
                name: shopName?.trim() || `${name}'s Store`,
                ownerId: tempOwnerId,
            });
            assignedShopId = newShop._id.toString();
        }
        const user = await User_1.User.create({
            name,
            email,
            password,
            shopId: assignedShopId,
            role: role ?? 'admin',
        });
        // Update shop owner with actual user id
        if (!shopId) {
            await Shop_1.Shop.findByIdAndUpdate(assignedShopId, { ownerId: user._id });
        }
        sendTokens(user, 201, res);
    } catch (err) {
        next(err);
    }
});
// ── POST /auth/login ───────────────────────────────────────────
router.post('/login', [
    (0, express_validator_1.body)('email').isEmail().normalizeEmail(),
    (0, express_validator_1.body)('password').notEmpty(),
], async (req, res, next) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            res.status(422).json({ success: false, message: 'Validation error', errors: errors.mapped() });
            return;
        }
        const { email, password } = req.body;
        const user = await User_1.User.findOne({ email }).select('+password');
        if (!user || !(await user.comparePassword(password))) {
            res.status(401).json({ success: false, message: 'Invalid email or password' });
            return;
        }
        if (!user.isActive) {
            res.status(401).json({ success: false, message: 'Account deactivated' });
            return;
        }
        user.lastLogin = new Date();
        await user.save({ validateBeforeSave: false });
        sendTokens(user, 200, res);
    } catch (err) {
        next(err);
    }
});
// ── POST /auth/refresh ─────────────────────────────────────────
router.post('/refresh', async (req, res) => {
    const { refreshToken } = req.body;
    if (!refreshToken) {
        res.status(400).json({ success: false, message: 'Refresh token required' });
        return;
    }
    try {
        const decoded = jsonwebtoken_1.default.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
        const user = await User_1.User.findById(decoded.id);
        if (!user) {
            res.status(401).json({ success: false, message: 'Invalid token' });
            return;
        }
        const newAccess = signAccess(user._id.toString());
        const newRefresh = signRefresh(user._id.toString());
        res.json({ success: true, data: { accessToken: newAccess, refreshToken: newRefresh } });
    }
    catch {
        res.status(401).json({ success: false, message: 'Invalid or expired refresh token' });
    }
});
// ── POST /auth/logout ──────────────────────────────────────────
router.post('/logout', auth_1.protect, async (_req, res) => {
    res.json({ success: true, message: 'Logged out successfully' });
});
// ── GET /auth/me ───────────────────────────────────────────────
router.get('/me', auth_1.protect, async (req, res) => {
    res.json({ success: true, data: req.user });
});
// ── PATCH /auth/change-password ────────────────────────────────
router.patch('/change-password', auth_1.protect, [(0, express_validator_1.body)('currentPassword').notEmpty(), (0, express_validator_1.body)('newPassword').isLength({ min: 6 })], async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    const user = await User_1.User.findById(req.user._id).select('+password');
    if (!user || !(await user.comparePassword(currentPassword))) {
        res.status(401).json({ success: false, message: 'Current password incorrect' });
        return;
    }
    user.password = newPassword;
    await user.save();
    sendTokens(user, 200, res);
});
exports.default = router;

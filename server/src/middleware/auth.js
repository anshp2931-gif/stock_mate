"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.shopGuard = exports.authorize = exports.protect = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_1 = require("../models/User");
const AppError_1 = require("../utils/AppError");
// ── Verify JWT ─────────────────────────────────────────────────
const protect = async (req, _res, next) => {
    try {
        const auth = req.headers.authorization;
        if (!auth?.startsWith('Bearer '))
            throw new AppError_1.AppError('Not authenticated', 401);
        const token = auth.split(' ')[1];
        const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET);
        const user = await User_1.User.findById(decoded.id).select('+password');
        if (!user)
            throw new AppError_1.AppError('User no longer exists', 401);
        if (!user.isActive)
            throw new AppError_1.AppError('Account is deactivated', 401);
        if (user.changedPasswordAfter(decoded.iat)) {
            throw new AppError_1.AppError('Password recently changed. Please log in again.', 401);
        }
        req.user = user;
        next();
    }
    catch (err) {
        next(err);
    }
};
exports.protect = protect;
// ── Role authorization ─────────────────────────────────────────
const authorize = (...roles) => (req, _res, next) => {
    if (!req.user) {
        next(new AppError_1.AppError('Not authenticated', 401));
        return;
    }
    if (!roles.includes(req.user.role)) {
        next(new AppError_1.AppError('You do not have permission for this action', 403));
        return;
    }
    next();
};
exports.authorize = authorize;
// ── Shop isolation guard ───────────────────────────────────────
const shopGuard = (req, _res, next) => {
    if (!req.user) {
        next(new AppError_1.AppError('Not authenticated', 401));
        return;
    }
    // Inject shopId into body/query so controllers can trust it
    req.shopId = req.user.shopId.toString();
    next();
};
exports.shopGuard = shopGuard;

"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.setupSockets = setupSockets;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_1 = require("../models/User");
const logger_1 = require("../utils/logger");
function setupSockets(io) {
    // Socket Authentication Middleware
    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];
            if (!token) {
                return next(new Error('Authentication token required'));
            }
            const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || 'stockmate_super_secret_jwt_key_change_in_production');
            const user = await User_1.User.findById(decoded.id);
            if (!user || !user.isActive) {
                return next(new Error('User not found or inactive'));
            }
            socket.userId = user._id.toString();
            socket.shopId = user.shopId.toString();
            socket.role = user.role;
            next();
        }
        catch (err) {
            next(new Error('Invalid token'));
        }
    });
    io.on('connection', (socket) => {
        const { userId, shopId, role } = socket;
        logger_1.logger.info(`🔌 Socket connected: User ${userId} (Shop: ${shopId}, Role: ${role})`);
        // Join shop-specific room for multi-tenant isolation
        if (shopId) {
            socket.join(shopId);
        }
        // Ping/Pong health
        socket.on('ping', () => {
            socket.emit('pong', { timestamp: Date.now() });
        });
        socket.on('disconnect', () => {
            logger_1.logger.info(`🔌 Socket disconnected: User ${userId}`);
        });
    });
}

"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.io = void 0;
require("dotenv/config");
const express_1 = __importDefault(require("express"));
const http_1 = __importDefault(require("http"));
const mongoose_1 = __importDefault(require("mongoose"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const compression_1 = __importDefault(require("compression"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const socket_io_1 = require("socket.io");
const auth_1 = __importDefault(require("./routes/auth"));
const products_1 = __importDefault(require("./routes/products"));
const categories_1 = __importDefault(require("./routes/categories"));
const suppliers_1 = __importDefault(require("./routes/suppliers"));
const stock_1 = __importDefault(require("./routes/stock"));
const purchases_1 = __importDefault(require("./routes/purchases"));
const sales_1 = __importDefault(require("./routes/sales"));
const reports_1 = __importDefault(require("./routes/reports"));
const notifications_1 = __importDefault(require("./routes/notifications"));
const users_1 = __importDefault(require("./routes/users"));
const sockets_1 = require("./sockets");
const logger_1 = require("./utils/logger");
const errorHandler_1 = require("./middleware/errorHandler");
const PORT = Number(process.env.PORT ?? 3000);
const MONGODB = process.env.MONGODB_URI ?? 'mongodb://localhost:27017/stockmate';
// ── App ────────────────────────────────────────────────────────
const app = (0, express_1.default)();
const server = http_1.default.createServer(app);
// ── Socket.IO ──────────────────────────────────────────────────
exports.io = new socket_io_1.Server(server, {
    cors: { origin: '*', credentials: true },
    transports: ['websocket', 'polling'],
});
(0, sockets_1.setupSockets)(exports.io);
// ── Global Middleware ──────────────────────────────────────────
app.use((0, helmet_1.default)({
    crossOriginResourcePolicy: false,
}));
app.use((0, compression_1.default)());
app.use((0, morgan_1.default)('combined', { stream: { write: (msg) => logger_1.logger.info(msg.trim()) } }));
app.use((0, cors_1.default)({
    origin: (origin, callback) => callback(null, true),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
}));
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
app.use('/uploads', express_1.default.static('uploads'));
// ── Rate Limiting ──────────────────────────────────────────────
const limiter = (0, express_rate_limit_1.default)({
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS ?? 900000),
    max: Number(process.env.RATE_LIMIT_MAX ?? 100),
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many requests, please try again later.' },
});
const authLimiter = (0, express_rate_limit_1.default)({ windowMs: 15 * 60 * 1000, max: 20 });
app.use('/api', limiter);
app.use('/api/v1/auth', authLimiter);
// ── Health & Welcome ──────────────────────────────────────────
app.get('/', (_req, res) => {
    res.json({
        name: 'StockMate API',
        version: '1.0.0',
        status: 'running',
        dbStatus: mongoose_1.default.connection.readyState === 1 ? 'connected' : 'disconnected',
        health: '/health',
    });
});
app.get('/health', (_req, res) => {
    const isDbConnected = mongoose_1.default.connection.readyState === 1;
    res.json({
        status: isDbConnected ? 'ok' : 'degraded',
        db: isDbConnected ? 'connected' : 'disconnected',
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
    });
});
// ── API Routes ─────────────────────────────────────────────────
const BASE = '/api/v1';
app.use(`${BASE}/auth`, auth_1.default);
app.use(`${BASE}/products`, products_1.default);
app.use(`${BASE}/categories`, categories_1.default);
app.use(`${BASE}/suppliers`, suppliers_1.default);
app.use(`${BASE}/stock`, stock_1.default);
app.use(`${BASE}/purchases`, purchases_1.default);
app.use(`${BASE}/sales`, sales_1.default);
app.use(`${BASE}/reports`, reports_1.default);
app.use(`${BASE}/notifications`, notifications_1.default);
app.use(`${BASE}/users`, users_1.default);
// ── Error Handling ─────────────────────────────────────────────
app.use(errorHandler_1.notFound);
app.use(errorHandler_1.errorHandler);
// ── Database + Start ───────────────────────────────────────────
async function start() {
    // 1. Listen immediately on PORT so Render can detect open port
    server.listen(PORT, '0.0.0.0', () => {
        logger_1.logger.info(`🚀 StockMate API running on port ${PORT}`);
        logger_1.logger.info(`🔌 Socket.IO ready`);
    });

    // 2. Connect to MongoDB
    if (!process.env.MONGODB_URI) {
        logger_1.logger.warn('⚠️ MONGODB_URI environment variable is not set! Using localhost fallback.');
        logger_1.logger.warn('👉 On Render: Please add MONGODB_URI to your Environment Variables with your MongoDB Atlas cluster URI.');
    }

    try {
        await mongoose_1.default.connect(MONGODB, {
            serverSelectionTimeoutMS: 10000,
        });
        logger_1.logger.info(`✅ MongoDB connected successfully: ${MONGODB.replace(/:([^:@]{4})[^:@]*@/, ':****@')}`);
    }
    catch (err) {
        logger_1.logger.error('❌ Failed to connect to MongoDB:', err.message);
        logger_1.logger.warn('👉 The server is still running for healthchecks, but database queries will fail until a valid MONGODB_URI is provided.');
    }
}
mongoose_1.default.connection.on('error', (err) => logger_1.logger.error('DB error', err));
mongoose_1.default.connection.on('disconnected', () => logger_1.logger.warn('DB disconnected'));
process.on('SIGTERM', async () => {
    logger_1.logger.info('SIGTERM received, shutting down gracefully');
    server.close(async () => {
        await mongoose_1.default.disconnect();
        process.exit(0);
    });
});
start();
exports.default = app;

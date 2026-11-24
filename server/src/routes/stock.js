"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const mongoose_1 = __importDefault(require("mongoose"));
const express_validator_1 = require("express-validator");
const Product_1 = require("../models/Product");
const StockMovement_1 = require("../models/StockMovement");
const auth_1 = require("../middleware/auth");
const server_1 = require("../server");
const router = (0, express_1.Router)();
router.use(auth_1.protect, auth_1.shopGuard);
// ── POST /stock/adjust ─────────────────────────────────────────
router.post('/adjust', (0, auth_1.authorize)('admin', 'manager', 'staff'), [
    (0, express_validator_1.body)('productId').notEmpty(),
    (0, express_validator_1.body)('quantity').isFloat({ min: 0.001 }).withMessage('Quantity must be > 0'),
    (0, express_validator_1.body)('type').isIn(['increase', 'decrease', 'set']).withMessage('Invalid type'),
    (0, express_validator_1.body)('reason').trim().notEmpty().withMessage('Reason required'),
], async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        res.status(422).json({ success: false, errors: errors.mapped() });
        return;
    }
    const shopId = req.shopId;
    const { productId, quantity, type, reason, notes, idempotencyKey } = req.body;
    // Idempotency check
    if (idempotencyKey) {
        const existing = await StockMovement_1.StockMovement.findOne({ idempotencyKey });
        if (existing) {
            res.json({ success: true, data: existing, cached: true });
            return;
        }
    }
    const session = await mongoose_1.default.startSession();
    try {
        let movement;
        await session.withTransaction(async () => {
            const product = await Product_1.Product.findOne({ _id: productId, shopId }).session(session);
            if (!product)
                throw new Error('Product not found');
            const prev = product.currentStock;
            let newStock;
            if (type === 'increase')
                newStock = prev + quantity;
            else if (type === 'decrease') {
                if (prev < quantity)
                    throw new Error('Insufficient stock');
                newStock = prev - quantity;
            }
            else {
                newStock = quantity;
            }
            product.currentStock = newStock;
            await product.save({ session });
            movement = await StockMovement_1.StockMovement.create([{
                    shopId,
                    productId,
                    movementType: 'adjustment',
                    quantity: type === 'decrease' ? -quantity : quantity,
                    previousStock: prev,
                    newStock,
                    reason,
                    notes,
                    idempotencyKey,
                    performedBy: req.user._id,
                }], { session }).then((m) => m[0]);
        });
        // Real-time broadcast
        server_1.io.to(shopId).emit('stock:updated', {
            productId,
            currentStock: movement.newStock,
            movementId: movement._id,
        });
        res.status(201).json({ success: true, data: movement });
    }
    catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
    finally {
        await session.endSession();
    }
});
// ── GET /stock/movements ───────────────────────────────────────
router.get('/movements', async (req, res) => {
    const shopId = req.shopId;
    const page = Math.max(Number(req.query.page ?? 1), 1);
    const limit = Math.min(Number(req.query.limit ?? 20), 100);
    const productId = req.query.productId;
    const filter = { shopId };
    if (productId)
        filter.productId = new mongoose_1.default.Types.ObjectId(productId);
    const [data, total] = await Promise.all([
        StockMovement_1.StockMovement.find(filter)
            .populate('productId', 'name sku unit')
            .populate('performedBy', 'name')
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .lean(),
        StockMovement_1.StockMovement.countDocuments(filter),
    ]);
    res.json({
        success: true,
        data: { data, total, page, limit, totalPages: Math.ceil(total / limit) },
    });
});
// ── GET /stock/movements/product/:id ──────────────────────────
router.get('/movements/product/:id', async (req, res) => {
    const shopId = req.shopId;
    const page = Math.max(Number(req.query.page ?? 1), 1);
    const limit = Math.min(Number(req.query.limit ?? 20), 50);
    const [data, total] = await Promise.all([
        StockMovement_1.StockMovement.find({ shopId, productId: req.params.id })
            .populate('performedBy', 'name')
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .lean(),
        StockMovement_1.StockMovement.countDocuments({ shopId, productId: req.params.id }),
    ]);
    res.json({
        success: true,
        data: { data, total, page, limit, totalPages: Math.ceil(total / limit) },
    });
});
exports.default = router;

"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const mongoose_1 = __importDefault(require("mongoose"));
const express_validator_1 = require("express-validator");
const OrderModels_1 = require("../models/OrderModels");
const Product_1 = require("../models/Product");
const StockMovement_1 = require("../models/StockMovement");
const auth_1 = require("../middleware/auth");
const server_1 = require("../server");
const router = (0, express_1.Router)();
router.use(auth_1.protect, auth_1.shopGuard);
function genPurchaseNumber(shopId) {
    return `PO-${Date.now()}-${shopId.slice(-4).toUpperCase()}`;
}
function calculateTotals(items, taxRate = 0, discount = 0) {
    const subtotal = items.reduce((acc, i) => acc + i.quantity * i.unitCost, 0);
    const taxAmount = subtotal * (taxRate / 100);
    const totalAmount = subtotal + taxAmount - discount;
    return { subtotal, taxAmount, discountAmount: discount, totalAmount };
}
// ── GET /purchases ─────────────────────────────────────────────
router.get('/', async (req, res) => {
    const shopId = req.shopId;
    const page = Math.max(Number(req.query.page ?? 1), 1);
    const limit = Math.min(Number(req.query.limit ?? 20), 100);
    const status = req.query.status;
    const filter = { shopId };
    if (status)
        filter.status = status;
    const [data, total] = await Promise.all([
        OrderModels_1.Purchase.find(filter)
            .populate('supplierId', 'name phone email')
            .sort({ orderDate: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .lean(),
        OrderModels_1.Purchase.countDocuments(filter),
    ]);
    res.json({ success: true, data: { data, total, page, limit, totalPages: Math.ceil(total / limit) } });
});
// ── GET /purchases/:id ─────────────────────────────────────────
router.get('/:id', async (req, res) => {
    const shopId = req.shopId;
    const purchase = await OrderModels_1.Purchase.findOne({ _id: req.params.id, shopId })
        .populate('supplierId')
        .populate('items.productId', 'name sku unit')
        .lean();
    if (!purchase) {
        res.status(404).json({ success: false, message: 'Purchase not found' });
        return;
    }
    res.json({ success: true, data: purchase });
});
// ── POST /purchases ────────────────────────────────────────────
router.post('/', (0, auth_1.authorize)('admin', 'manager'), [
    (0, express_validator_1.body)('supplierId').notEmpty(),
    (0, express_validator_1.body)('items').isArray({ min: 1 }),
    (0, express_validator_1.body)('items.*.productId').notEmpty(),
    (0, express_validator_1.body)('items.*.quantity').isFloat({ min: 1 }),
    (0, express_validator_1.body)('items.*.unitCost').isFloat({ min: 0 }),
], async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        res.status(422).json({ success: false, errors: errors.mapped() });
        return;
    }
    const shopId = req.shopId;
    const { supplierId, items, taxRate, discountAmount, notes, orderDate, expectedDate } = req.body;
    const enriched = items.map((i) => ({
        ...i,
        totalCost: i.quantity * i.unitCost,
        receivedQuantity: 0,
    }));
    const totals = calculateTotals(items, taxRate, discountAmount);
    const purchase = await OrderModels_1.Purchase.create({
        shopId,
        purchaseNumber: genPurchaseNumber(shopId),
        supplierId,
        items: enriched,
        ...totals,
        orderDate: orderDate ? new Date(orderDate) : new Date(),
        expectedDate: expectedDate ? new Date(expectedDate) : undefined,
        notes,
        status: 'draft',
        createdBy: req.user._id,
    });
    res.status(201).json({ success: true, data: purchase });
});
// ── POST /purchases/:id/receive ────────────────────────────────
router.post('/:id/receive', (0, auth_1.authorize)('admin', 'manager', 'staff'), async (req, res) => {
    const shopId = req.shopId;
    const { items } = req.body;
    if (!items?.length) {
        res.status(400).json({ success: false, message: 'Items required' });
        return;
    }
    const session = await mongoose_1.default.startSession();
    try {
        let updatedPurchase;
        await session.withTransaction(async () => {
            const purchase = await OrderModels_1.Purchase.findOne({ _id: req.params.id, shopId }).session(session);
            if (!purchase)
                throw new Error('Purchase not found');
            if (purchase.status === 'cancelled' || purchase.status === 'received') {
                throw new Error(`Cannot receive items for a ${purchase.status} purchase`);
            }
            for (const { itemId, receivedQty } of items) {
                const item = purchase.items.id ? purchase.items.id(itemId) : purchase.items.find((i) => i._id?.toString() === itemId);
                if (!item)
                    throw new Error(`Item ${itemId} not found`);
                const remaining = item.quantity - item.receivedQuantity;
                if (receivedQty > remaining) {
                    throw new Error(`Cannot receive ${receivedQty} — only ${remaining} remaining`);
                }
                item.receivedQuantity += receivedQty;
                // Atomically increase stock
                const product = await Product_1.Product.findOne({ _id: item.productId, shopId }).session(session);
                if (!product)
                    throw new Error('Product not found');
                const prev = product.currentStock;
                product.currentStock += receivedQty;
                await product.save({ session });
                await StockMovement_1.StockMovement.create([{
                        shopId,
                        productId: item.productId,
                        movementType: 'purchase',
                        quantity: receivedQty,
                        previousStock: prev,
                        newStock: product.currentStock,
                        unitCost: item.unitCost,
                        totalCost: receivedQty * item.unitCost,
                        referenceId: purchase._id,
                        referenceModel: 'Purchase',
                        performedBy: req.user._id,
                    }], { session });
            }
            // Update status
            const allReceived = purchase.items.every((i) => i.receivedQuantity >= i.quantity);
            const anyReceived = purchase.items.some((i) => i.receivedQuantity > 0);
            purchase.status = allReceived ? 'received' : anyReceived ? 'partial' : purchase.status;
            if (allReceived)
                purchase.receivedDate = new Date();
            await purchase.save({ session });
            updatedPurchase = purchase;
        });
        server_1.io.to(shopId).emit('purchase:updated', { purchaseId: req.params.id, status: updatedPurchase.status });
        res.json({ success: true, data: updatedPurchase });
    }
    catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
    finally {
        await session.endSession();
    }
});
// ── PATCH /purchases/:id/cancel ────────────────────────────────
router.patch('/:id/cancel', (0, auth_1.authorize)('admin', 'manager'), async (req, res) => {
    const shopId = req.shopId;
    const purchase = await OrderModels_1.Purchase.findOneAndUpdate({ _id: req.params.id, shopId, status: { $in: ['draft', 'ordered'] } }, { status: 'cancelled' }, { new: true });
    if (!purchase) {
        res.status(400).json({ success: false, message: 'Cannot cancel this purchase' });
        return;
    }
    res.json({ success: true, data: purchase });
});
exports.default = router;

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
function genSaleNumber(shopId) {
    return `INV-${Date.now()}-${shopId.slice(-4).toUpperCase()}`;
}
// ── GET /sales ─────────────────────────────────────────────────
router.get('/', async (req, res) => {
    const shopId = req.shopId;
    const page = Math.max(Number(req.query.page ?? 1), 1);
    const limit = Math.min(Number(req.query.limit ?? 20), 100);
    const status = req.query.status;
    const filter = { shopId };
    if (status)
        filter.status = status;
    const [data, total] = await Promise.all([
        OrderModels_1.Sale.find(filter)
            .sort({ saleDate: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .lean(),
        OrderModels_1.Sale.countDocuments(filter),
    ]);
    res.json({ success: true, data: { data, total, page, limit, totalPages: Math.ceil(total / limit) } });
});
// ── GET /sales/:id ─────────────────────────────────────────────
router.get('/:id', async (req, res) => {
    const shopId = req.shopId;
    const sale = await OrderModels_1.Sale.findOne({ _id: req.params.id, shopId })
        .populate('items.productId', 'name sku unit')
        .lean();
    if (!sale) {
        res.status(404).json({ success: false, message: 'Sale not found' });
        return;
    }
    res.json({ success: true, data: sale });
});
// ── POST /sales (Create and complete sale with atomic stock decrease) ──
router.post('/', (0, auth_1.authorize)('admin', 'manager', 'staff'), [
    (0, express_validator_1.body)('items').isArray({ min: 1 }).withMessage('At least one item required'),
    (0, express_validator_1.body)('items.*.productId').notEmpty(),
    (0, express_validator_1.body)('items.*.quantity').isFloat({ min: 1 }),
    (0, express_validator_1.body)('paymentMethod').isIn(['cash', 'card', 'upi', 'bank_transfer', 'credit']),
], async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        res.status(422).json({ success: false, errors: errors.mapped() });
        return;
    }
    const shopId = req.shopId;
    const { items, paymentMethod, customerName, customerId, notes, discountAmount = 0, paidAmount, idempotencyKey } = req.body;
    if (idempotencyKey) {
        const existing = await OrderModels_1.Sale.findOne({ idempotencyKey });
        if (existing) {
            res.json({ success: true, data: existing, cached: true });
            return;
        }
    }
    const session = await mongoose_1.default.startSession();
    try {
        let createdSale;
        await session.withTransaction(async () => {
            let subtotal = 0;
            let totalTax = 0;
            const processedItems = [];
            // Validate stock and compute price strictly from server
            for (const item of items) {
                const product = await Product_1.Product.findOne({ _id: item.productId, shopId }).session(session);
                if (!product)
                    throw new Error(`Product ${item.productId} not found`);
                if (!product.isActive)
                    throw new Error(`Product ${product.name} is inactive`);
                if (product.currentStock < item.quantity) {
                    throw new Error(`Insufficient stock for ${product.name}. Available: ${product.currentStock}`);
                }
                const unitPrice = product.sellingPrice;
                const taxRate = product.taxRate || 0;
                const itemDiscount = item.discount || 0;
                const lineTotal = item.quantity * unitPrice - itemDiscount;
                const lineTax = lineTotal * (taxRate / 100);
                subtotal += lineTotal;
                totalTax += lineTax;
                processedItems.push({
                    productId: product._id,
                    productName: product.name,
                    sku: product.sku,
                    quantity: item.quantity,
                    unitPrice,
                    discount: itemDiscount,
                    taxRate,
                    totalPrice: lineTotal + lineTax,
                    returnedQty: 0,
                });
                // Atomically decrement stock
                const prev = product.currentStock;
                product.currentStock -= item.quantity;
                await product.save({ session });
                // Record stock movement
                await StockMovement_1.StockMovement.create([{
                        shopId,
                        productId: product._id,
                        movementType: 'sale',
                        quantity: -item.quantity,
                        previousStock: prev,
                        newStock: product.currentStock,
                        unitCost: product.costPrice,
                        totalCost: item.quantity * product.costPrice,
                        performedBy: req.user._id,
                    }], { session });
            }
            const grandTotal = Math.max(0, subtotal + totalTax - discountAmount);
            const actualPaid = paidAmount !== undefined ? Number(paidAmount) : grandTotal;
            const change = Math.max(0, actualPaid - grandTotal);
            createdSale = await OrderModels_1.Sale.create([{
                    shopId,
                    saleNumber: genSaleNumber(shopId),
                    customerId,
                    customerName,
                    status: 'completed',
                    items: processedItems,
                    subtotal,
                    taxAmount: totalTax,
                    discountAmount,
                    totalAmount: grandTotal,
                    paidAmount: actualPaid,
                    change,
                    paymentMethod,
                    saleDate: new Date(),
                    notes,
                    createdBy: req.user._id,
                    idempotencyKey,
                }], { session }).then(resArr => resArr[0]);
        });
        // Notify clients
        server_1.io.to(shopId).emit('sale:created', { saleId: createdSale._id, totalAmount: createdSale.totalAmount });
        res.status(201).json({ success: true, data: createdSale });
    }
    catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
    finally {
        await session.endSession();
    }
});
// ── POST /sales/:id/return (Process return with stock reversal) ─
router.post('/:id/return', (0, auth_1.authorize)('admin', 'manager'), async (req, res) => {
    const shopId = req.shopId;
    const { items } = req.body;
    const session = await mongoose_1.default.startSession();
    try {
        let updatedSale;
        await session.withTransaction(async () => {
            const sale = await OrderModels_1.Sale.findOne({ _id: req.params.id, shopId }).session(session);
            if (!sale)
                throw new Error('Sale not found');
            if (sale.status === 'cancelled')
                throw new Error('Cannot return items on cancelled sale');
            for (const retItem of items) {
                const item = sale.items.id ? sale.items.id(retItem.itemId) : sale.items.find((i) => i._id?.toString() === retItem.itemId);
                if (!item)
                    throw new Error(`Sale item ${retItem.itemId} not found`);
                const availableToReturn = item.quantity - item.returnedQty;
                if (retItem.quantity > availableToReturn) {
                    throw new Error(`Cannot return ${retItem.quantity}. Only ${availableToReturn} remaining.`);
                }
                item.returnedQty += retItem.quantity;
                // Revert stock
                const product = await Product_1.Product.findOne({ _id: item.productId, shopId }).session(session);
                if (product) {
                    const prev = product.currentStock;
                    product.currentStock += retItem.quantity;
                    await product.save({ session });
                    await StockMovement_1.StockMovement.create([{
                            shopId,
                            productId: product._id,
                            movementType: 'return_in',
                            quantity: retItem.quantity,
                            previousStock: prev,
                            newStock: product.currentStock,
                            reason: retItem.reason || 'Customer return',
                            referenceId: sale._id,
                            referenceModel: 'Sale',
                            performedBy: req.user._id,
                        }], { session });
                }
            }
            const allReturned = sale.items.every(i => i.returnedQty >= i.quantity);
            if (allReturned)
                sale.status = 'returned';
            await sale.save({ session });
            updatedSale = sale;
        });
        res.json({ success: true, data: updatedSale });
    }
    catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
    finally {
        await session.endSession();
    }
});
exports.default = router;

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
const router = (0, express_1.Router)();
router.use(auth_1.protect, auth_1.shopGuard);
// ── GET /products ──────────────────────────────────────────────
router.get('/', async (req, res) => {
    const shopId = req.shopId;
    const page = Math.max(Number(req.query.page ?? 1), 1);
    const limit = Math.min(Number(req.query.limit ?? 20), 100);
    const search = (req.query.search ?? '');
    const catId = req.query.categoryId;
    const sortBy = (req.query.sortBy ?? 'name');
    const sortOrder = req.query.sortOrder === 'desc' ? -1 : 1;
    const filter = { shopId, isActive: true };
    if (search)
        filter.$text = { $search: search };
    if (catId)
        filter.categoryId = new mongoose_1.default.Types.ObjectId(catId);
    const [data, total] = await Promise.all([
        Product_1.Product.find(filter)
            .populate('categoryId', 'name color')
            .populate('supplierId', 'name')
            .sort({ [sortBy]: sortOrder })
            .skip((page - 1) * limit)
            .limit(limit)
            .lean(),
        Product_1.Product.countDocuments(filter),
    ]);
    res.json({
        success: true,
        data: { data, total, page, limit, totalPages: Math.ceil(total / limit) },
    });
});
// ── GET /products/low-stock ────────────────────────────────────
router.get('/low-stock', async (req, res) => {
    const shopId = req.shopId;
    const data = await Product_1.Product.find({
        shopId,
        isActive: true,
        $expr: { $lte: ['$currentStock', '$minimumStock'] },
    }).sort({ currentStock: 1 }).lean();
    res.json({ success: true, data });
});
// ── GET /products/out-of-stock ─────────────────────────────────
router.get('/out-of-stock', async (req, res) => {
    const shopId = req.shopId;
    const data = await Product_1.Product.find({ shopId, isActive: true, currentStock: 0 })
        .sort({ name: 1 }).lean();
    res.json({ success: true, data });
});
// ── GET /products/barcode/:barcode ─────────────────────────────
router.get('/barcode/:barcode', async (req, res) => {
    const shopId = req.shopId;
    const product = await Product_1.Product.findOne({ shopId, barcode: req.params.barcode, isActive: true })
        .populate('categoryId', 'name color')
        .lean();
    if (!product) {
        res.status(404).json({ success: false, message: 'Product not found' });
        return;
    }
    res.json({ success: true, data: product });
});
// ── GET /products/:id ──────────────────────────────────────────
router.get('/:id', async (req, res) => {
    const shopId = req.shopId;
    const product = await Product_1.Product.findOne({ _id: req.params.id, shopId })
        .populate('categoryId', 'name color')
        .populate('supplierId', 'name phone')
        .lean();
    if (!product) {
        res.status(404).json({ success: false, message: 'Product not found' });
        return;
    }
    res.json({ success: true, data: product });
});
// ── POST /products ─────────────────────────────────────────────
router.post('/', (0, auth_1.authorize)('admin', 'manager'), [
    (0, express_validator_1.body)('name').trim().notEmpty().withMessage('Name required'),
    (0, express_validator_1.body)('sku').trim().notEmpty().withMessage('SKU required'),
    (0, express_validator_1.body)('categoryId').notEmpty().withMessage('Category required'),
    (0, express_validator_1.body)('costPrice').isFloat({ min: 0 }).withMessage('Cost price must be >= 0'),
    (0, express_validator_1.body)('sellingPrice').isFloat({ min: 0 }).withMessage('Selling price must be >= 0'),
], async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        res.status(422).json({ success: false, errors: errors.mapped() });
        return;
    }
    const shopId = req.shopId;
    const product = await Product_1.Product.create({
        ...req.body,
        shopId,
        createdBy: req.user._id,
    });
    res.status(201).json({ success: true, data: product });
});
// ── PUT /products/:id ──────────────────────────────────────────
router.put('/:id', (0, auth_1.authorize)('admin', 'manager'), async (req, res) => {
    const shopId = req.shopId;
    const { currentStock, ...updateData } = req.body;
    void currentStock; // stock changes must go through stock service
    const product = await Product_1.Product.findOneAndUpdate({ _id: req.params.id, shopId }, { ...updateData, updatedBy: req.user._id }, { new: true, runValidators: true });
    if (!product) {
        res.status(404).json({ success: false, message: 'Product not found' });
        return;
    }
    res.json({ success: true, data: product });
});
// ── DELETE /products/:id ───────────────────────────────────────
router.delete('/:id', (0, auth_1.authorize)('admin'), async (req, res) => {
    const shopId = req.shopId;
    // Check for historical movements — archive instead of delete
    const hasHistory = await StockMovement_1.StockMovement.exists({ productId: req.params.id, shopId });
    if (hasHistory) {
        await Product_1.Product.findOneAndUpdate({ _id: req.params.id, shopId }, { isActive: false });
        res.json({ success: true, message: 'Product archived (has transaction history)' });
        return;
    }
    await Product_1.Product.findOneAndDelete({ _id: req.params.id, shopId });
    res.json({ success: true, message: 'Product deleted' });
});
exports.default = router;

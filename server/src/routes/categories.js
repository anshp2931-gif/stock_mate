"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const Category_1 = require("../models/Category");
const Product_1 = require("../models/Product");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.protect, auth_1.shopGuard);
// GET /categories
router.get('/', async (req, res) => {
    const shopId = req.shopId;
    const categories = await Category_1.Category.find({ shopId }).sort({ name: 1 }).lean();
    // Aggregate product counts
    const counts = await Product_1.Product.aggregate([
        { $match: { shopId: categories[0]?.shopId, isActive: true } },
        { $group: { _id: '$categoryId', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(counts.map(c => [c._id.toString(), c.count]));
    const enriched = categories.map(cat => ({
        ...cat,
        productCount: countMap.get(cat._id.toString()) || 0,
    }));
    res.json({ success: true, data: { data: enriched, total: enriched.length } });
});
// GET /categories/:id
router.get('/:id', async (req, res) => {
    const shopId = req.shopId;
    const category = await Category_1.Category.findOne({ _id: req.params.id, shopId }).lean();
    if (!category) {
        res.status(404).json({ success: false, message: 'Category not found' });
        return;
    }
    res.json({ success: true, data: category });
});
// POST /categories
router.post('/', (0, auth_1.authorize)('admin', 'manager'), [(0, express_validator_1.body)('name').trim().notEmpty().withMessage('Category name is required')], async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        res.status(422).json({ success: false, errors: errors.mapped() });
        return;
    }
    const shopId = req.shopId;
    const category = await Category_1.Category.create({ ...req.body, shopId });
    res.status(201).json({ success: true, data: category });
});
// PUT /categories/:id
router.put('/:id', (0, auth_1.authorize)('admin', 'manager'), async (req, res) => {
    const shopId = req.shopId;
    const category = await Category_1.Category.findOneAndUpdate({ _id: req.params.id, shopId }, req.body, { new: true, runValidators: true });
    if (!category) {
        res.status(404).json({ success: false, message: 'Category not found' });
        return;
    }
    res.json({ success: true, data: category });
});
// DELETE /categories/:id
router.delete('/:id', (0, auth_1.authorize)('admin'), async (req, res) => {
    const shopId = req.shopId;
    const productCount = await Product_1.Product.countDocuments({ categoryId: req.params.id, shopId, isActive: true });
    if (productCount > 0) {
        res.status(400).json({ success: false, message: `Cannot delete category: contains ${productCount} active products.` });
        return;
    }
    await Category_1.Category.findOneAndDelete({ _id: req.params.id, shopId });
    res.json({ success: true, message: 'Category deleted' });
});
exports.default = router;

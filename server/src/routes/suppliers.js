"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const Supplier_1 = require("../models/Supplier");
const OrderModels_1 = require("../models/OrderModels");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.protect, auth_1.shopGuard);
// GET /suppliers
router.get('/', async (req, res) => {
    const shopId = req.shopId;
    const suppliers = await Supplier_1.Supplier.find({ shopId }).sort({ name: 1 }).lean();
    res.json({ success: true, data: { data: suppliers, total: suppliers.length } });
});
// GET /suppliers/:id
router.get('/:id', async (req, res) => {
    const shopId = req.shopId;
    const supplier = await Supplier_1.Supplier.findOne({ _id: req.params.id, shopId }).lean();
    if (!supplier) {
        res.status(404).json({ success: false, message: 'Supplier not found' });
        return;
    }
    res.json({ success: true, data: supplier });
});
// POST /suppliers
router.post('/', (0, auth_1.authorize)('admin', 'manager'), [
    (0, express_validator_1.body)('name').trim().notEmpty(),
    (0, express_validator_1.body)('contactPerson').trim().notEmpty(),
    (0, express_validator_1.body)('email').isEmail(),
    (0, express_validator_1.body)('phone').trim().notEmpty(),
    (0, express_validator_1.body)('address').trim().notEmpty(),
    (0, express_validator_1.body)('city').trim().notEmpty(),
], async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        res.status(422).json({ success: false, errors: errors.mapped() });
        return;
    }
    const shopId = req.shopId;
    const supplier = await Supplier_1.Supplier.create({ ...req.body, shopId });
    res.status(201).json({ success: true, data: supplier });
});
// PUT /suppliers/:id
router.put('/:id', (0, auth_1.authorize)('admin', 'manager'), async (req, res) => {
    const shopId = req.shopId;
    const supplier = await Supplier_1.Supplier.findOneAndUpdate({ _id: req.params.id, shopId }, req.body, { new: true, runValidators: true });
    if (!supplier) {
        res.status(404).json({ success: false, message: 'Supplier not found' });
        return;
    }
    res.json({ success: true, data: supplier });
});
// DELETE /suppliers/:id
router.delete('/:id', (0, auth_1.authorize)('admin'), async (req, res) => {
    const shopId = req.shopId;
    const hasPurchases = await OrderModels_1.Purchase.exists({ supplierId: req.params.id, shopId });
    if (hasPurchases) {
        await Supplier_1.Supplier.findOneAndUpdate({ _id: req.params.id, shopId }, { isActive: false });
        res.json({ success: true, message: 'Supplier archived (has purchase records)' });
        return;
    }
    await Supplier_1.Supplier.findOneAndDelete({ _id: req.params.id, shopId });
    res.json({ success: true, message: 'Supplier deleted' });
});
exports.default = router;

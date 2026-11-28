"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const User_1 = require("../models/User");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.protect, auth_1.shopGuard);
// GET /users (Admin/Manager view)
router.get('/', (0, auth_1.authorize)('admin', 'manager'), async (req, res) => {
    const shopId = req.shopId;
    const users = await User_1.User.find({ shopId }).select('-password').sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: users });
});
// POST /users (Create staff/manager)
router.post('/', (0, auth_1.authorize)('admin'), [
    (0, express_validator_1.body)('name').trim().notEmpty(),
    (0, express_validator_1.body)('email').isEmail().normalizeEmail(),
    (0, express_validator_1.body)('password').isLength({ min: 6 }),
    (0, express_validator_1.body)('role').isIn(['manager', 'staff']),
], async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        res.status(422).json({ success: false, errors: errors.mapped() });
        return;
    }
    const shopId = req.shopId;
    const { name, email, password, role } = req.body;
    const existing = await User_1.User.findOne({ email, shopId });
    if (existing) {
        res.status(409).json({ success: false, message: 'Email already exists for this shop' });
        return;
    }
    const newUser = await User_1.User.create({ name, email, password, role, shopId });
    res.status(201).json({ success: true, data: newUser });
});
// PATCH /users/:id/status (Toggle active)
router.patch('/:id/status', (0, auth_1.authorize)('admin'), async (req, res) => {
    const shopId = req.shopId;
    const { isActive } = req.body;
    const updated = await User_1.User.findOneAndUpdate({ _id: req.params.id, shopId }, { isActive }, { new: true }).select('-password');
    if (!updated) {
        res.status(404).json({ success: false, message: 'User not found' });
        return;
    }
    res.json({ success: true, data: updated });
});
exports.default = router;

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const Notification_1 = require("../models/Notification");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.protect, auth_1.shopGuard);
// GET /notifications
router.get('/', async (req, res) => {
    const shopId = req.shopId;
    const notifications = await Notification_1.Notification.find({ shopId }).sort({ createdAt: -1 }).limit(50).lean();
    res.json({ success: true, data: notifications });
});
// PATCH /notifications/:id/read
router.patch('/:id/read', async (req, res) => {
    const shopId = req.shopId;
    const notif = await Notification_1.Notification.findOneAndUpdate({ _id: req.params.id, shopId }, { isRead: true }, { new: true });
    if (!notif) {
        res.status(404).json({ success: false, message: 'Notification not found' });
        return;
    }
    res.json({ success: true, data: notif });
});
// POST /notifications/read-all
router.post('/read-all', async (req, res) => {
    const shopId = req.shopId;
    await Notification_1.Notification.updateMany({ shopId, isRead: false }, { isRead: true });
    res.json({ success: true, message: 'All notifications marked as read' });
});
exports.default = router;

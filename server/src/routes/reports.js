"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const mongoose_1 = __importDefault(require("mongoose"));
const Product_1 = require("../models/Product");
const OrderModels_1 = require("../models/OrderModels");
const StockMovement_1 = require("../models/StockMovement");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.protect, auth_1.shopGuard);
// GET /reports/stock
router.get('/stock', async (req, res) => {
    const shopId = new mongoose_1.default.Types.ObjectId(req.shopId);
    const [products, valuationAgg, lowStockItems, outOfStockItems, recentMovements] = await Promise.all([
        Product_1.Product.countDocuments({ shopId, isActive: true }),
        Product_1.Product.aggregate([
            { $match: { shopId, isActive: true } },
            { $group: { _id: null, totalVal: { $sum: { $multiply: ['$currentStock', '$costPrice'] } } } },
        ]),
        Product_1.Product.find({ shopId, isActive: true, $expr: { $lte: ['$currentStock', '$minimumStock'] } }).limit(20).lean(),
        Product_1.Product.find({ shopId, isActive: true, currentStock: 0 }).limit(20).lean(),
        StockMovement_1.StockMovement.find({ shopId }).sort({ createdAt: -1 }).limit(10).populate('productId', 'name sku').lean(),
    ]);
    res.json({
        success: true,
        data: {
            totalProducts: products,
            totalValue: valuationAgg[0]?.totalVal || 0,
            lowStockItems,
            outOfStockItems,
            overStockItems: [],
            recentMovements,
        },
    });
});
// GET /reports/sales
router.get('/sales', async (req, res) => {
    const shopId = new mongoose_1.default.Types.ObjectId(req.shopId);
    const { startDate, endDate } = req.query;
    const match = { shopId, status: 'completed' };
    if (startDate && endDate) {
        match.saleDate = { $gte: new Date(startDate), $lte: new Date(endDate + 'T23:59:59.999Z') };
    }
    const [salesSummary, topProducts] = await Promise.all([
        OrderModels_1.Sale.aggregate([
            { $match: match },
            {
                $group: {
                    _id: null,
                    totalSales: { $sum: 1 },
                    totalRevenue: { $sum: '$totalAmount' },
                    totalCost: { $sum: '$subtotal' }, // simplified estimation
                },
            },
        ]),
        OrderModels_1.Sale.aggregate([
            { $match: match },
            { $unwind: '$items' },
            {
                $group: {
                    _id: '$items.productId',
                    name: { $first: '$items.productName' },
                    quantity: { $sum: '$items.quantity' },
                    revenue: { $sum: '$items.totalPrice' },
                },
            },
            { $sort: { revenue: -1 } },
            { $limit: 5 },
        ]),
    ]);
    const summary = salesSummary[0] || { totalSales: 0, totalRevenue: 0, totalCost: 0 };
    const grossProfit = summary.totalRevenue - summary.totalCost;
    const profitMargin = summary.totalRevenue > 0 ? (grossProfit / summary.totalRevenue) * 100 : 0;
    res.json({
        success: true,
        data: {
            period: `${startDate || 'All'} - ${endDate || 'Now'}`,
            totalSales: summary.totalSales,
            totalRevenue: summary.totalRevenue,
            totalCost: summary.totalCost,
            grossProfit,
            profitMargin,
            topProducts: topProducts.map(tp => ({
                product: { id: tp._id, name: tp.name },
                quantity: tp.quantity,
                revenue: tp.revenue,
            })),
            salesByCategory: [],
            dailySales: [],
        },
    });
});
exports.default = router;

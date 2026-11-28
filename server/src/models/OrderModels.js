"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.Sale = exports.Purchase = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const purchaseItemSchema = new mongoose_1.Schema({
    productId: { type: mongoose_1.Schema.Types.ObjectId, ref: 'Product', required: true },
    quantity: { type: Number, required: true, min: 1 },
    unitCost: { type: Number, required: true, min: 0 },
    totalCost: { type: Number, required: true, min: 0 },
    receivedQuantity: { type: Number, default: 0, min: 0 },
}, { _id: true });
const purchaseSchema = new mongoose_1.Schema({
    shopId: { type: mongoose_1.Schema.Types.ObjectId, ref: 'Shop', required: true },
    purchaseNumber: { type: String, required: true },
    supplierId: { type: mongoose_1.Schema.Types.ObjectId, ref: 'Supplier', required: true },
    status: { type: String, enum: ['draft', 'ordered', 'partial', 'received', 'cancelled'], default: 'draft' },
    orderDate: { type: Date, required: true, default: Date.now },
    expectedDate: { type: Date },
    receivedDate: { type: Date },
    items: { type: [purchaseItemSchema], required: true, validate: (v) => v.length > 0 },
    subtotal: { type: Number, required: true, min: 0 },
    taxAmount: { type: Number, default: 0, min: 0 },
    discountAmount: { type: Number, default: 0, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    paidAmount: { type: Number, default: 0, min: 0 },
    notes: { type: String, maxlength: 1000 },
    createdBy: { type: mongoose_1.Schema.Types.ObjectId, ref: 'User', required: true },
    idempotencyKey: { type: String },
}, { timestamps: true });
purchaseSchema.index({ shopId: 1, purchaseNumber: 1 }, { unique: true });
purchaseSchema.index({ shopId: 1, supplierId: 1 });
purchaseSchema.index({ shopId: 1, status: 1 });
purchaseSchema.index({ shopId: 1, orderDate: -1 });
purchaseSchema.set('toJSON', { versionKey: false });
exports.Purchase = mongoose_1.default.model('Purchase', purchaseSchema);
const saleItemSchema = new mongoose_1.Schema({
    productId: { type: mongoose_1.Schema.Types.ObjectId, ref: 'Product', required: true },
    productName: { type: String, required: true },
    sku: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    taxRate: { type: Number, default: 0, min: 0 },
    totalPrice: { type: Number, required: true, min: 0 },
    returnedQty: { type: Number, default: 0, min: 0 },
}, { _id: true });
const saleSchema = new mongoose_1.Schema({
    shopId: { type: mongoose_1.Schema.Types.ObjectId, ref: 'Shop', required: true },
    saleNumber: { type: String, required: true },
    customerId: { type: mongoose_1.Schema.Types.ObjectId },
    customerName: { type: String },
    status: { type: String, enum: ['draft', 'completed', 'returned', 'cancelled'], default: 'draft' },
    items: { type: [saleItemSchema], required: true, validate: (v) => v.length > 0 },
    subtotal: { type: Number, required: true, min: 0 },
    taxAmount: { type: Number, default: 0, min: 0 },
    discountAmount: { type: Number, default: 0, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    paidAmount: { type: Number, required: true, min: 0 },
    change: { type: Number, default: 0 },
    paymentMethod: { type: String, enum: ['cash', 'card', 'upi', 'bank_transfer', 'credit'], required: true },
    saleDate: { type: Date, default: Date.now },
    notes: { type: String, maxlength: 1000 },
    createdBy: { type: mongoose_1.Schema.Types.ObjectId, ref: 'User', required: true },
    idempotencyKey: { type: String, sparse: true, unique: true },
}, { timestamps: true });
saleSchema.index({ shopId: 1, saleNumber: 1 }, { unique: true });
saleSchema.index({ shopId: 1, status: 1 });
saleSchema.index({ shopId: 1, saleDate: -1 });
saleSchema.set('toJSON', { versionKey: false });
exports.Sale = mongoose_1.default.model('Sale', saleSchema);

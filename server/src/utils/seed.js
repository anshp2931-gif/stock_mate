"use strict";
/**
 * StockMate Seed Script
 * Run: cd backend && npm run seed
 *
 * Seeds:
 *  - 4 Categories
 *  - 3 Suppliers
 *  - 15 Products (with realistic Indian pricing)
 *  - 10 Sales (last 7 days, various payment methods)
 *  - 3 Purchases
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
dotenv_1.default.config({ path: path_1.default.join(__dirname, '../../.env') });
const User_1 = require("../models/User");
const Shop_1 = require("../models/Shop");
const Category_1 = require("../models/Category");
const Supplier_1 = require("../models/Supplier");
const Product_1 = require("../models/Product");
const OrderModels_1 = require("../models/OrderModels");
const OrderModels_2 = require("../models/OrderModels");
// ─── helpers ────────────────────────────────────────────────────────────────
function daysAgo(n) {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return d;
}
function rand(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}
function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}
// ─── main ───────────────────────────────────────────────────────────────────
async function seed() {
    const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/stockmate';
    await mongoose_1.default.connect(MONGO_URI);
    console.log('✅ MongoDB connected');
    // ── 1. Find the existing admin user ──────────────────────────────────────
    const adminUser = await User_1.User.findOne({ email: 'ansh23@gmail.com' });
    if (!adminUser) {
        console.error('❌ User ansh23@gmail.com not found. Register first, then run seed.');
        process.exit(1);
    }
    const userId = adminUser._id;
    // ── 2. Find or create a Shop for this user ────────────────────────────────
    let shop = await Shop_1.Shop.findOne({ ownerId: userId });
    if (!shop) {
        shop = await Shop_1.Shop.create({
            name: 'Ansh General Store',
            ownerId: userId,
            currency: 'INR',
            timezone: 'Asia/Kolkata',
            address: 'Shop No. 12, Nehru Market, Delhi - 110001',
            phone: '9876543210',
            email: 'ansh23@gmail.com',
            gstNumber: '07AABCU9603R1ZV',
        });
        console.log('🏪 Shop created:', shop.name);
    }
    else {
        console.log('🏪 Shop found:', shop.name);
    }
    const shopId = shop._id;
    // ── 3. Clear existing seeded data (safe re-run) ───────────────────────────
    await Promise.all([
        Category_1.Category.deleteMany({ shopId }),
        Supplier_1.Supplier.deleteMany({ shopId }),
        Product_1.Product.deleteMany({ shopId }),
        OrderModels_1.Sale.deleteMany({ shopId }),
        OrderModels_2.Purchase.deleteMany({ shopId }),
    ]);
    console.log('🧹 Old seed data cleared');
    // ── 4. Categories ─────────────────────────────────────────────────────────
    const categories = await Category_1.Category.insertMany([
        {
            shopId,
            name: 'Electronics',
            description: 'Mobile accessories, chargers, cables, etc.',
            color: '#6366f1',
            icon: 'smartphone',
        },
        {
            shopId,
            name: 'FMCG',
            description: 'Fast Moving Consumer Goods — daily essentials',
            color: '#10b981',
            icon: 'shopping-bag',
        },
        {
            shopId,
            name: 'Clothing',
            description: 'T-shirts, shirts, trousers, etc.',
            color: '#f59e0b',
            icon: 'shirt',
        },
        {
            shopId,
            name: 'Food & Beverages',
            description: 'Snacks, drinks, packaged food',
            color: '#ef4444',
            icon: 'coffee',
        },
    ]);
    console.log(`📦 ${categories.length} categories created`);
    const [catElec, catFMCG, catCloth, catFood] = categories;
    // ── 5. Suppliers ──────────────────────────────────────────────────────────
    const suppliers = await Supplier_1.Supplier.insertMany([
        {
            shopId,
            name: 'Raj Electronics Pvt. Ltd.',
            contactPerson: 'Rajesh Kumar',
            email: 'rajesh@rajelectronics.in',
            phone: '9811223344',
            address: '45, Lajpat Nagar, New Delhi',
            city: 'Delhi',
            country: 'India',
            taxId: 'GSTIN: 07RAJEL1234A1Z5',
            paymentTerms: 'Net 30',
            notes: 'Preferred electronics supplier. Delivers within 3 days.',
            isActive: true,
        },
        {
            shopId,
            name: 'Sharma Trading Co.',
            contactPerson: 'Vikram Sharma',
            email: 'vikram@sharmatrading.com',
            phone: '9922334455',
            address: '12-B, Industrial Area Phase 2, Chandigarh',
            city: 'Chandigarh',
            country: 'India',
            taxId: 'GSTIN: 03SHATC5678B2Z3',
            paymentTerms: 'Net 15',
            notes: 'FMCG and clothing supplier. Bulk discounts available.',
            isActive: true,
        },
        {
            shopId,
            name: 'Mumbai Wholesale Bazaar',
            contactPerson: 'Priya Desai',
            email: 'priya@mumbaibaazar.com',
            phone: '9733445566',
            address: 'Dharavi Market, Mumbai - 400017',
            city: 'Mumbai',
            country: 'India',
            paymentTerms: 'Cash on Delivery',
            notes: 'Food & Beverages specialist. COD only.',
            isActive: true,
        },
    ]);
    console.log(`🚚 ${suppliers.length} suppliers created`);
    const [supElec, supSharma, supMumbai] = suppliers;
    // ── 6. Products ───────────────────────────────────────────────────────────
    const products = await Product_1.Product.insertMany([
        // Electronics
        {
            shopId,
            name: 'USB Type-C Charging Cable 1m',
            sku: 'ELEC-001',
            barcode: '8901030874051',
            description: 'Fast charging USB-C cable, 1 meter, braided nylon',
            categoryId: catElec._id,
            supplierId: supElec._id,
            unit: 'pcs',
            costPrice: 80,
            sellingPrice: 149,
            currentStock: 120,
            minimumStock: 20,
            maximumStock: 500,
            reorderPoint: 30,
            reorderQuantity: 100,
            taxRate: 18,
            location: 'Shelf A1',
            createdBy: userId,
        },
        {
            shopId,
            name: 'Mobile Phone Back Cover (Universal)',
            sku: 'ELEC-002',
            barcode: '8901030874052',
            description: 'Transparent TPU back cover for most smartphones',
            categoryId: catElec._id,
            supplierId: supElec._id,
            unit: 'pcs',
            costPrice: 45,
            sellingPrice: 99,
            currentStock: 8, // LOW STOCK — will show alert
            minimumStock: 15,
            reorderPoint: 15,
            reorderQuantity: 50,
            taxRate: 18,
            location: 'Shelf A2',
            createdBy: userId,
        },
        {
            shopId,
            name: 'Earphones with Mic (Wired)',
            sku: 'ELEC-003',
            description: '3.5mm jack earphones, in-ear, with microphone',
            categoryId: catElec._id,
            supplierId: supElec._id,
            unit: 'pcs',
            costPrice: 120,
            sellingPrice: 249,
            currentStock: 65,
            minimumStock: 10,
            reorderPoint: 15,
            reorderQuantity: 50,
            taxRate: 18,
            location: 'Shelf A3',
            createdBy: userId,
        },
        {
            shopId,
            name: '20000mAh Power Bank',
            sku: 'ELEC-004',
            description: 'Dual USB output, fast charge, LED indicator',
            categoryId: catElec._id,
            supplierId: supElec._id,
            unit: 'pcs',
            costPrice: 650,
            sellingPrice: 1199,
            currentStock: 4, // LOW STOCK
            minimumStock: 5,
            reorderPoint: 5,
            reorderQuantity: 20,
            taxRate: 18,
            location: 'Shelf A4',
            createdBy: userId,
        },
        // FMCG
        {
            shopId,
            name: 'Surf Excel Matic Liquid 1L',
            sku: 'FMCG-001',
            barcode: '8901030529569',
            description: 'Liquid detergent for front-load washing machines',
            categoryId: catFMCG._id,
            supplierId: supSharma._id,
            unit: 'bottle',
            costPrice: 195,
            sellingPrice: 249,
            currentStock: 88,
            minimumStock: 20,
            reorderPoint: 25,
            reorderQuantity: 48,
            taxRate: 5,
            location: 'Shelf B1',
            createdBy: userId,
        },
        {
            shopId,
            name: 'Colgate MaxFresh Toothpaste 150g',
            sku: 'FMCG-002',
            barcode: '8901030007650',
            categoryId: catFMCG._id,
            supplierId: supSharma._id,
            unit: 'tube',
            costPrice: 72,
            sellingPrice: 95,
            currentStock: 145,
            minimumStock: 30,
            reorderPoint: 40,
            reorderQuantity: 100,
            taxRate: 12,
            location: 'Shelf B2',
            createdBy: userId,
        },
        {
            shopId,
            name: 'Dettol Antiseptic Liquid 500ml',
            sku: 'FMCG-003',
            barcode: '6281004012763',
            categoryId: catFMCG._id,
            supplierId: supSharma._id,
            unit: 'bottle',
            costPrice: 145,
            sellingPrice: 189,
            currentStock: 3, // VERY LOW STOCK
            minimumStock: 10,
            reorderPoint: 10,
            reorderQuantity: 48,
            taxRate: 12,
            location: 'Shelf B3',
            createdBy: userId,
        },
        // Clothing
        {
            shopId,
            name: 'Round Neck T-Shirt (White)',
            sku: 'CLO-001',
            description: '100% cotton, sizes S/M/L/XL available',
            categoryId: catCloth._id,
            supplierId: supSharma._id,
            unit: 'pcs',
            costPrice: 180,
            sellingPrice: 349,
            currentStock: 42,
            minimumStock: 10,
            reorderPoint: 15,
            reorderQuantity: 30,
            taxRate: 5,
            location: 'Shelf C1',
            createdBy: userId,
        },
        {
            shopId,
            name: 'Denim Jeans (Blue)',
            sku: 'CLO-002',
            description: 'Slim fit denim jeans, waist 28-38',
            categoryId: catCloth._id,
            supplierId: supSharma._id,
            unit: 'pcs',
            costPrice: 450,
            sellingPrice: 799,
            currentStock: 28,
            minimumStock: 8,
            reorderPoint: 10,
            reorderQuantity: 20,
            taxRate: 5,
            location: 'Shelf C2',
            createdBy: userId,
        },
        {
            shopId,
            name: 'Formal Shirt (Blue Checks)',
            sku: 'CLO-003',
            description: 'Cotton blend, full sleeves, sizes S-XXL',
            categoryId: catCloth._id,
            supplierId: supSharma._id,
            unit: 'pcs',
            costPrice: 350,
            sellingPrice: 649,
            currentStock: 19,
            minimumStock: 5,
            reorderPoint: 8,
            reorderQuantity: 20,
            taxRate: 5,
            location: 'Shelf C3',
            createdBy: userId,
        },
        // Food & Beverages
        {
            shopId,
            name: 'Lays Classic Salted 26g',
            sku: 'FOOD-001',
            barcode: '8901491101122',
            categoryId: catFood._id,
            supplierId: supMumbai._id,
            unit: 'pcs',
            costPrice: 15,
            sellingPrice: 20,
            currentStock: 240,
            minimumStock: 50,
            reorderPoint: 60,
            reorderQuantity: 200,
            taxRate: 12,
            location: 'Shelf D1',
            expiryDate: new Date('2025-06-30'),
            createdBy: userId,
        },
        {
            shopId,
            name: 'Kurkure Masala Munch 90g',
            sku: 'FOOD-002',
            barcode: '8901491204214',
            categoryId: catFood._id,
            supplierId: supMumbai._id,
            unit: 'pcs',
            costPrice: 28,
            sellingPrice: 40,
            currentStock: 180,
            minimumStock: 40,
            reorderPoint: 50,
            reorderQuantity: 150,
            taxRate: 12,
            location: 'Shelf D1',
            expiryDate: new Date('2025-08-15'),
            createdBy: userId,
        },
        {
            shopId,
            name: 'Coca-Cola 600ml',
            sku: 'FOOD-003',
            barcode: '5449000000996',
            categoryId: catFood._id,
            supplierId: supMumbai._id,
            unit: 'bottle',
            costPrice: 32,
            sellingPrice: 45,
            currentStock: 96,
            minimumStock: 24,
            reorderPoint: 30,
            reorderQuantity: 48,
            taxRate: 28,
            location: 'Fridge 1',
            expiryDate: new Date('2025-12-31'),
            createdBy: userId,
        },
        {
            shopId,
            name: 'Red Bull Energy Drink 250ml',
            sku: 'FOOD-004',
            barcode: '9002490100070',
            categoryId: catFood._id,
            supplierId: supMumbai._id,
            unit: 'can',
            costPrice: 95,
            sellingPrice: 135,
            currentStock: 6, // LOW STOCK
            minimumStock: 12,
            reorderPoint: 12,
            reorderQuantity: 48,
            taxRate: 28,
            location: 'Fridge 1',
            expiryDate: new Date('2026-03-31'),
            createdBy: userId,
        },
        {
            shopId,
            name: 'Britannia Good Day Cashew Cookies 150g',
            sku: 'FOOD-005',
            barcode: '8901063010933',
            categoryId: catFood._id,
            supplierId: supMumbai._id,
            unit: 'pack',
            costPrice: 42,
            sellingPrice: 55,
            currentStock: 75,
            minimumStock: 20,
            reorderPoint: 25,
            reorderQuantity: 60,
            taxRate: 18,
            location: 'Shelf D2',
            expiryDate: new Date('2025-05-20'),
            createdBy: userId,
        },
    ]);
    console.log(`🛍️  ${products.length} products created`);
    // ── 7. Sales (last 7 days) ────────────────────────────────────────────────
    const paymentMethods = ['cash', 'upi', 'card'];
    const customerNames = [
        'Rahul Gupta', 'Priya Sharma', 'Amit Verma', 'Sunita Patel',
        'Walk-in Customer', 'Rohit Jain', 'Deepika Singh', 'Mohit Yadav',
        'Kavita Nair', 'Aarav Mehta',
    ];
    const salesData = [
        // Sale 0 — 6 days ago
        {
            daysBack: 6,
            items: [
                { product: products[0], qty: 2 }, // 2x USB Cable
                { product: products[10], qty: 5 }, // 5x Lays
            ],
            paymentMethod: 'cash',
            customerName: customerNames[0],
        },
        // Sale 1 — 5 days ago
        {
            daysBack: 5,
            items: [
                { product: products[7], qty: 1 }, // T-Shirt
                { product: products[8], qty: 1 }, // Jeans
            ],
            paymentMethod: 'upi',
            customerName: customerNames[1],
        },
        // Sale 2 — 5 days ago
        {
            daysBack: 5,
            items: [
                { product: products[5], qty: 2 }, // Toothpaste
                { product: products[4], qty: 1 }, // Surf Excel
            ],
            paymentMethod: 'cash',
            customerName: customerNames[2],
        },
        // Sale 3 — 4 days ago
        {
            daysBack: 4,
            items: [
                { product: products[2], qty: 1 }, // Earphones
                { product: products[11], qty: 3 }, // Kurkure
                { product: products[12], qty: 2 }, // Coca-Cola
            ],
            paymentMethod: 'upi',
            customerName: customerNames[3],
        },
        // Sale 4 — 4 days ago
        {
            daysBack: 4,
            items: [
                { product: products[9], qty: 1 }, // Formal Shirt
            ],
            paymentMethod: 'card',
            customerName: customerNames[4],
        },
        // Sale 5 — 3 days ago
        {
            daysBack: 3,
            items: [
                { product: products[0], qty: 3 }, // USB Cables
                { product: products[1], qty: 2 }, // Back Cover
                { product: products[13], qty: 4 }, // Red Bull
            ],
            paymentMethod: 'upi',
            customerName: customerNames[5],
        },
        // Sale 6 — 2 days ago
        {
            daysBack: 2,
            items: [
                { product: products[3], qty: 1 }, // Power Bank
            ],
            paymentMethod: 'card',
            customerName: customerNames[6],
        },
        // Sale 7 — 2 days ago
        {
            daysBack: 2,
            items: [
                { product: products[14], qty: 2 }, // Britannia cookies
                { product: products[10], qty: 10 }, // Lays x10
                { product: products[12], qty: 6 }, // Coke x6
            ],
            paymentMethod: 'cash',
            customerName: customerNames[7],
        },
        // Sale 8 — today
        {
            daysBack: 0,
            items: [
                { product: products[6], qty: 1 }, // Dettol
                { product: products[5], qty: 1 }, // Toothpaste
            ],
            paymentMethod: 'upi',
            customerName: customerNames[8],
        },
        // Sale 9 — today
        {
            daysBack: 0,
            items: [
                { product: products[7], qty: 2 }, // 2x T-Shirts
                { product: products[11], qty: 5 }, // Kurkure
                { product: products[13], qty: 2 }, // Red Bull
            ],
            paymentMethod: 'cash',
            customerName: customerNames[9],
        },
    ];
    const saleDocs = salesData.map((s, i) => {
        const saleDate = daysAgo(s.daysBack);
        const items = s.items.map((item) => {
            const taxRate = item.product.taxRate;
            const unitPrice = item.product.sellingPrice;
            const totalPrice = +(unitPrice * item.qty).toFixed(2);
            return {
                productId: item.product._id,
                productName: item.product.name,
                sku: item.product.sku,
                quantity: item.qty,
                unitPrice,
                discount: 0,
                taxRate,
                totalPrice,
                returnedQty: 0,
            };
        });
        const subtotal = +items.reduce((acc, it) => acc + it.totalPrice, 0).toFixed(2);
        const taxAmount = +items.reduce((acc, it) => acc + it.totalPrice * it.taxRate / 100, 0).toFixed(2);
        const totalAmount = +(subtotal + taxAmount).toFixed(2);
        const saleNumber = `SALE-2024-${String(i + 1).padStart(4, '0')}`;
        return {
            shopId,
            saleNumber,
            customerName: s.customerName,
            status: 'completed',
            items,
            subtotal,
            taxAmount,
            discountAmount: 0,
            totalAmount,
            paidAmount: totalAmount,
            change: 0,
            paymentMethod: s.paymentMethod,
            saleDate,
            createdBy: userId,
            idempotencyKey: `seed-sale-${i}`,
        };
    });
    await OrderModels_1.Sale.insertMany(saleDocs);
    console.log(`🧾 ${saleDocs.length} sales created`);
    // ── 8. Purchases ──────────────────────────────────────────────────────────
    const purchasesData = [
        {
            daysBack: 10,
            supplierId: supElec._id,
            purchaseNumber: 'PO-2024-0001',
            status: 'received',
            items: [
                { product: products[0], qty: 100, unitCost: 80 },
                { product: products[2], qty: 50, unitCost: 120 },
            ],
        },
        {
            daysBack: 7,
            supplierId: supSharma._id,
            purchaseNumber: 'PO-2024-0002',
            status: 'received',
            items: [
                { product: products[4], qty: 48, unitCost: 195 },
                { product: products[5], qty: 100, unitCost: 72 },
                { product: products[7], qty: 30, unitCost: 180 },
            ],
        },
        {
            daysBack: 2,
            supplierId: supMumbai._id,
            purchaseNumber: 'PO-2024-0003',
            status: 'ordered',
            items: [
                { product: products[10], qty: 200, unitCost: 15 },
                { product: products[11], qty: 150, unitCost: 28 },
                { product: products[12], qty: 48, unitCost: 32 },
            ],
        },
    ];
    const purchaseDocs = purchasesData.map((p) => {
        const items = p.items.map((item) => ({
            productId: item.product._id,
            quantity: item.qty,
            unitCost: item.unitCost,
            totalCost: +(item.qty * item.unitCost).toFixed(2),
            receivedQuantity: p.status === 'received' ? item.qty : 0,
        }));
        const subtotal = +items.reduce((acc, it) => acc + it.totalCost, 0).toFixed(2);
        const taxAmount = +(subtotal * 0.18).toFixed(2);
        const totalAmount = +(subtotal + taxAmount).toFixed(2);
        return {
            shopId,
            purchaseNumber: p.purchaseNumber,
            supplierId: p.supplierId,
            status: p.status,
            orderDate: daysAgo(p.daysBack),
            expectedDate: daysAgo(p.daysBack - 3),
            receivedDate: p.status === 'received' ? daysAgo(p.daysBack - 2) : undefined,
            items,
            subtotal,
            taxAmount,
            discountAmount: 0,
            totalAmount,
            paidAmount: p.status === 'received' ? totalAmount : 0,
            createdBy: userId,
        };
    });
    await OrderModels_2.Purchase.insertMany(purchaseDocs);
    console.log(`📥 ${purchaseDocs.length} purchases created`);
    // ── Summary ───────────────────────────────────────────────────────────────
    console.log('\n🎉 Seed complete!');
    console.log('────────────────────────────────');
    console.log(`👤 User:        ansh23@gmail.com`);
    console.log(`🏪 Shop:        ${shop.name}`);
    console.log(`📦 Categories:  ${categories.length}`);
    console.log(`🚚 Suppliers:   ${suppliers.length}`);
    console.log(`🛍️  Products:    ${products.length}`);
    console.log(`🧾 Sales:       ${saleDocs.length}`);
    console.log(`📥 Purchases:   ${purchaseDocs.length}`);
    console.log('────────────────────────────────');
    console.log('Open the app and check Dashboard! 🚀\n');
    await mongoose_1.default.disconnect();
    process.exit(0);
}
seed().catch((err) => {
    console.error('❌ Seed failed:', err);
    process.exit(1);
});

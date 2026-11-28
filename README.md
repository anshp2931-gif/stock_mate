# StockMate - Smart Inventory & Billing Management OS

StockMate is a full-featured inventory, stock management, and billing system built for retail stores, warehouses, and small-to-medium businesses. It features an intuitive **React Native (Expo)** mobile application and a robust **Node.js (Express & MongoDB)** backend.

---

## 🚀 Key Features

- 📦 **Product & Inventory Tracking**: Real-time stock levels, category categorization, low-stock warnings, and barcode integration.
- ⚡ **Point of Sale (POS) & Billing**: Instant checkout, receipt generation, and discount calculations.
- 🔄 **Purchases & Supplier Management**: Create purchase orders, track incoming stock, and manage supplier profiles.
- 📊 **Analytics & Reports**: Visual sales dashboards, profit margin trends, top-selling items, and daily/monthly summaries.
- 📶 **Offline-First Sync**: Full offline capability with automatic background sync when network connectivity is restored.
- 🔐 **Role-Based Access Control**: Secure JWT authentication for Store Owners, Managers, and Cashiers.

---

## 📁 Project Architecture

```
StockMate/
├── client/                     # React Native Expo Frontend
│   ├── src/
│   │   ├── app/                # Expo Router screens (Auth, Tabs, Product, Sales)
│   │   ├── components/         # Reusable UI components
│   │   ├── constants/          # Theme, styling, and API endpoints
│   │   ├── services/           # Axios HTTP client and data services
│   │   └── store/              # Zustand state management (Auth, Sync, UI)
│   ├── assets/                 # App icons, splash screens, and branding
│   ├── app.json                # Expo project configuration
│   └── package.json
│
├── server/                     # Express & MongoDB Backend
│   ├── src/
│   │   ├── config/             # Database and server config
│   │   ├── controllers/        # Route controllers
│   │   ├── middleware/         # Auth, validation, and error handlers
│   │   ├── models/             # Mongoose schemas (User, Product, Sale, etc.)
│   │   ├── routes/             # RESTful API route definitions
│   │   ├── sockets/            # Real-time WebSocket handlers
│   │   ├── utils/              # App errors and logging
│   │   ├── seed.js             # Initial database seed script
│   │   └── server.js           # Server entry point
│   ├── .env.example
│   └── package.json
│
└── README.md
```

---

## 🛠️ Tech Stack

### Frontend (Mobile App)
- **Framework**: React Native with Expo (SDK 58)
- **Navigation**: Expo Router (File-based routing)
- **State Management**: Zustand
- **Data Fetching**: TanStack React Query & Axios
- **Form Handling**: React Hook Form & Zod
- **Styling**: React Native Paper & Custom Theme

### Backend (REST API)
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT & Bcrypt password hashing
- **Real-time**: Socket.io

---

## ⚙️ Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB instance (local or MongoDB Atlas)
- Expo Go app on mobile or Android/iOS Emulator

### 1. Server Setup
```bash
cd server
npm install
cp .env.example .env
npm run dev
```

### 2. Mobile App Setup
```bash
cd client
npm install --legacy-peer-deps
npx expo start
```

---

## 📄 License
MIT License. Built with ❤️ for store owners and inventory managers.

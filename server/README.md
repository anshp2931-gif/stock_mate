# StockMate Server

Express + MongoDB + Socket.IO Backend API for StockMate Inventory Management.

## Quick Start
```bash
# 1. Install dependencies
npm install

# 2. Seed initial data
npm run seed

# 3. Start development server
npm run dev
```

## Structure
- `src/config/`: Database configuration
- `src/controllers/`: Request handler logic
- `src/middleware/`: Auth and error handler middlewares
- `src/models/`: Mongoose data models
- `src/routes/`: Express API endpoints
- `src/utils/`: Logger and AppError utilities
- `src/seed.js`: Database seeder
- `src/server.js`: Application entry point

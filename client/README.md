# StockMate – Mobile Inventory & Order Management

[![Expo SDK](https://img.shields.io/badge/Expo-SDK%2058-blue.svg)](https://expo.dev/)
[![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB.svg)](https://reactnative.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict%20Mode-blue.svg)](https://www.typescriptlang.org/)

StockMate is a full-featured inventory and order management system built for high-performance retail and warehouse operations.

---

## 📱 Mobile Architecture
- **Framework**: Expo SDK 58 (Expo Router v4, React Native 0.88, TypeScript Strict Mode)
- **State Management**: Zustand v5 + TanStack Query v5
- **Local Database**: Expo SQLite v15
- **Hardware Integration**: Expo Camera v16 + Barcode Scanner v13
- **Secure Storage**: Expo SecureStore v14
- **Push Notifications**: Expo Notifications v0.29

## 🖥 Backend Architecture
- **Runtime**: Node.js + Express + TypeScript
- **Database**: MongoDB + Mongoose (Transactions & Atomic Operators)
- **WebSockets**: Socket.IO with Shop-level tenant isolation
- **Security**: Helmet, CORS, Rate Limiting, bcryptjs, JWT Refresh Rotation

---

## 🚀 Quick Start Guide

### 1. Backend Setup
```bash
cd StockMate/backend
npm install
cp .env.example .env
npm run dev
```

### 2. Mobile App Setup
```bash
cd StockMate
npm install
npx expo start
```

---

## 🧪 Running Automated Tests

```bash
# Unit Tests (Inventory logic, RBAC, Sync queue)
npm run test:unit

# API Integration Tests
npm run test:integration

# UI Component Tests
npm run test:ui

# Full Coverage Suite
npm run test:coverage
```

---

## 📦 Android APK & AAB Release Commands

### Prerequisites
Install EAS CLI globally if not already installed:
```bash
npm install -g eas-cli
eas login
```

### 1. Generate Standalone Android APK (Preview / Device Testing)
To generate an APK file that can be downloaded and installed directly on any physical Android smartphone or tablet:
```bash
cd StockMate
eas build --platform android --profile preview
```
- **Profile**: `preview`
- **Output Artifact**: `.apk`
- **Distribution**: Internal side-loading on Android devices.

### 2. Generate Production Android App Bundle (AAB for Google Play Store)
To generate the final release bundle for the Google Play Store:
```bash
cd StockMate
eas build --platform android --profile production
```
- **Profile**: `production`
- **Output Artifact**: `.aab` (Android App Bundle with release optimizations)

### 3. Local APK Generation using Expo Prebuild (Without EAS Cloud)
For generating native Android builds locally on a machine with Android Studio and Android SDK installed:
```bash
cd StockMate
npx expo prebuild --platform android
cd android
./gradlew assembleRelease
```
The output APK will be generated at:
`android/app/build/outputs/apk/release/app-release.apk`

---

## 🔍 Expo Doctor & Release Verification

Run Expo Doctor to verify dependency compatibility with Expo SDK 58:
```bash
npx expo-doctor
```
Verify TypeScript strict mode:
```bash
npm run type-check
```

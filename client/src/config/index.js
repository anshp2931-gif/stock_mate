import Constants from 'expo-constants';
import { API_BASE_URL, WS_URL } from '@/constants/api';

const ENV = {
  development: {
    apiUrl: API_BASE_URL,
    wsUrl: WS_URL,
    appEnv: 'development'
  },
  staging: {
    apiUrl: 'https://staging-api.stockmate.app/v1',
    wsUrl: 'wss://staging-api.stockmate.app',
    appEnv: 'staging'
  },
  production: {
    apiUrl: 'https://api.stockmate.app/v1',
    wsUrl: 'wss://api.stockmate.app',
    appEnv: 'production'
  }
};



export const config = {
  apiUrl: API_BASE_URL,
  wsUrl: WS_URL,
  appEnv: 'development',
  appName: 'StockMate',
  appVersion: Constants.expoConfig?.version ?? '1.0.0',
  buildNumber: Constants.expoConfig?.android?.versionCode ?? 1,
  pagination: {
    defaultLimit: 20,
    maxLimit: 100
  },
  sync: {
    intervalMs: 30_000,
    maxRetries: 3,
    retryDelayMs: 5_000
  },
  barcode: {
    scanTimeout: 10_000
  },
  notifications: {
    lowStockThresholdDays: 3
  },
  realtime: {
    reconnectIntervalMs: 5_000,
    maxReconnectAttempts: 10
  }
};

export default config;
const { getDefaultConfig } = require('expo/metro-config');

// Tell expo-router to look for screens in src/app/ instead of app/
process.env.EXPO_ROUTER_APP_ROOT = './src/app';

// getDefaultConfig already enables CSS/SCSS support (isCSSEnabled: true by default)
const config = getDefaultConfig(__dirname);

// Watch the whole client folder
config.watchFolders = [__dirname];

// DO NOT override sourceExts — getDefaultConfig already adds css, scss, sass, jsx, etc.

module.exports = config;

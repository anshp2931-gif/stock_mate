import * as SecureStore from 'expo-secure-store';
import { post } from './apiClient';
import { ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY } from './apiClient';








export const authService = {
  async login(credentials) {
    const data = await post('/auth/login', credentials);
    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, data.accessToken);
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, data.refreshToken);
    return data;
  },

  async register(registerData) {
    const data = await post('/auth/register', registerData);
    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, data.accessToken);
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, data.refreshToken);
    return data;
  },

  async logout() {
    try {
      await post('/auth/logout');
    } catch {

      // Always clear local tokens even if API fails
    } finally {await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
      await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
    }
  },

  async getProfile() {
    return post('/auth/me');
  },

  async updateProfile(data) {
    return post('/auth/profile', data);
  },

  async changePassword(currentPassword, newPassword) {
    await post('/auth/change-password', { currentPassword, newPassword });
  },

  async forgotPassword(email) {
    await post('/auth/forgot-password', { email });
  },

  async resetPassword(token, newPassword) {
    await post('/auth/reset-password', { token, newPassword });
  },

  async getStoredTokens() {
    const [accessToken, refreshToken] = await Promise.all([
    SecureStore.getItemAsync(ACCESS_TOKEN_KEY),
    SecureStore.getItemAsync(REFRESH_TOKEN_KEY)]
    );
    return { accessToken, refreshToken };
  }
};

export default authService;
import { create } from 'zustand';
import { authService } from '@/services/api/authService';


// ── RBAC permission map ───────────────────────────────────────────────────────
const ROLE_PERMISSIONS = {
  admin: [
  'products.view', 'products.create', 'products.edit', 'products.delete',
  'categories.view', 'categories.create', 'categories.edit', 'categories.delete',
  'suppliers.view', 'suppliers.create', 'suppliers.edit', 'suppliers.delete',
  'purchases.view', 'purchases.create', 'purchases.edit', 'purchases.delete',
  'sales.view', 'sales.create', 'sales.edit', 'sales.delete',
  'stock.view', 'stock.adjust',
  'reports.view', 'reports.export',
  'users.view', 'users.create', 'users.edit', 'users.delete',
  'settings.view', 'settings.edit'],

  manager: [
  'products.view', 'products.create', 'products.edit',
  'categories.view', 'categories.create', 'categories.edit',
  'suppliers.view', 'suppliers.create', 'suppliers.edit',
  'purchases.view', 'purchases.create', 'purchases.edit',
  'sales.view', 'sales.create', 'sales.edit',
  'stock.view', 'stock.adjust',
  'reports.view', 'reports.export',
  'users.view',
  'settings.view'],

  staff: [
  'products.view', 'products.edit',
  'categories.view',
  'suppliers.view',
  'purchases.view', 'purchases.create',
  'sales.view', 'sales.create',
  'stock.view', 'stock.adjust',
  'reports.view'],

  viewer: [
  'products.view',
  'categories.view',
  'suppliers.view',
  'purchases.view',
  'sales.view',
  'stock.view',
  'reports.view']

};

// ── Store interface ───────────────────────────────────────────────────────────


















export const useAuthStore = create()((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  initialize: async () => {
    set({ isLoading: true });
    try {
      const { accessToken } = await authService.getStoredTokens();
      if (accessToken) {
        const user = await authService.getProfile();
        set({ user, token: accessToken, isAuthenticated: true });
      }
    } catch {
      // Clear stale tokens
      await authService.logout();
      set({ user: null, token: null, isAuthenticated: false });
    } finally {
      set({ isLoading: false });
    }
  },

  login: async (credentials) => {
    set({ isLoading: true, error: null });
    try {
      const { user, accessToken } = await authService.login(credentials);
      set({ user, token: accessToken, isAuthenticated: true });
    } catch (err) {
      const msg = err?.message ?? 'Login failed';
      set({ error: msg });
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },

  register: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const { user, accessToken } = await authService.register(data);
      set({ user, token: accessToken, isAuthenticated: true });
    } catch (err) {
      const msg = err?.message ?? 'Registration failed';
      set({ error: msg });
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      await authService.logout();
    } finally {
      set({ user: null, token: null, isAuthenticated: false, isLoading: false });
    }
  },

  refreshUser: async () => {
    try {
      const user = await authService.getProfile();
      set({ user });
    } catch {

      // token expired — handled by interceptor
    }},

  hasPermission: (permission) => {
    const { user } = get();
    if (!user) return false;
    return ROLE_PERMISSIONS[user.role]?.includes(permission) ?? false;
  },

  hasRole: (role) => {
    const { user } = get();
    if (!user) return false;
    if (Array.isArray(role)) return role.includes(user.role);
    return user.role === role;
  },

  clearError: () => set({ error: null })
}));

export { ROLE_PERMISSIONS };
export default useAuthStore;
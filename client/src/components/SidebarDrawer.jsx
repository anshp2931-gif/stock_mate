import React from 'react';
import {
  View,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Alert,
  Platform,
  StatusBar } from
'react-native';
import { Text, Avatar, Divider } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDrawerStore } from '@/store/drawerStore';
import { useAuthStore } from '@/store/authStore';
import { useSyncStore } from '@/store/syncStore';
import { colors } from '@/constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const DRAWER_WIDTH = Math.min(SCREEN_WIDTH * 0.84, 340);












function NavItem({
  icon,
  label,
  badge,
  badgeColor,
  isDestructive,
  onPress,
  isActive
}) {
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      style={[
      styles.navItem,
      isActive && styles.navItemActive,
      isDestructive && styles.navItemDestructive]
      }>
      
      <View
        style={[
        styles.iconContainer,
        isActive && { backgroundColor: `${colors.primary}18` },
        isDestructive && { backgroundColor: '#fee2e2' }]
        }>
        
        <MaterialCommunityIcons
          name={icon}
          size={20}
          color={isDestructive ? colors.error : isActive ? colors.primary : '#475569'} />
        
      </View>
      <Text
        style={[
        styles.navLabel,
        isActive && styles.navLabelActive,
        isDestructive && { color: colors.error, fontWeight: '700' }]
        }>
        
        {label}
      </Text>
      {badge !== undefined &&
      <View style={[styles.badge, { backgroundColor: badgeColor || colors.primary }]}>
          <Text style={styles.badgeText}>{badge}</Text>
        </View>
      }
    </TouchableOpacity>);

}

export default function SidebarDrawer() {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { isOpen, closeDrawer } = useDrawerStore();
  const { user, logout, hasPermission } = useAuthStore();
  const { isOnline, pendingCount } = useSyncStore();

  const handleNavigate = (path) => {
    closeDrawer();
    setTimeout(() => {
      router.push(path);
    }, 150);
  };

  const handleLogout = () => {
    closeDrawer();
    setTimeout(() => {
      Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/(auth)/login');
        }
      }]
      );
    }, 200);
  };

  const topPadding = Math.max(
    insets.top,
    Platform.OS === 'android' ? StatusBar.currentHeight ?? 24 : 48
  ) + 12;
  const bottomPadding = Math.max(insets.bottom, 16) + 8;

  return (
    <Modal
      visible={isOpen}
      transparent
      animationType="fade"
      onRequestClose={closeDrawer}>
      
      <View style={styles.overlay}>
        {/* Backdrop */}
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={closeDrawer} />
        

        {/* Drawer Content */}
        <View style={[styles.drawerContainer, { paddingTop: topPadding, paddingBottom: bottomPadding }]}>
          {/* Brand & User Profile Header */}
          <View style={styles.header}>
            <View style={styles.brandRow}>
              <View style={styles.logoBadge}>
                <MaterialCommunityIcons name="cube-scan" size={24} color="#ffffff" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.brandTitle}>StockMate</Text>
                <Text style={styles.brandTag}>Smart Inventory OS</Text>
              </View>
              <TouchableOpacity onPress={closeDrawer} style={styles.closeBtn}>
                <MaterialCommunityIcons name="close" size={20} color="#64748b" />
              </TouchableOpacity>
            </View>

            {/* User Profile Card */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => handleNavigate('/(app)/profile')}
              style={styles.userCard}>
              
              <Avatar.Text
                size={40}
                label={(user?.name?.[0] ?? 'A').toUpperCase()}
                style={{ backgroundColor: colors.primary }}
                labelStyle={{ fontWeight: '800', color: '#ffffff', fontSize: 16 }} />
              
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.userName} numberOfLines={1}>
                  {user?.name ?? 'Ansh'}
                </Text>
                <Text style={styles.userEmail} numberOfLines={1}>
                  {user?.email ?? 'ansh23@gmail.com'}
                </Text>
              </View>
              <View style={styles.roleChip}>
                <Text style={styles.roleChipText}>
                  {(user?.role ?? 'Admin').toUpperCase()}
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          <Divider style={{ backgroundColor: '#f1f5f9', marginHorizontal: 16 }} />

          {/* Navigation Links Scrollable */}
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}>
            
            {/* Core Section */}
            <Text style={styles.sectionHeading}>CORE MENU</Text>
            <NavItem
              icon="view-dashboard-outline"
              label="Dashboard"
              route="/(app)/(tabs)/dashboard"
              isActive={pathname.includes('/dashboard')}
              onPress={() => handleNavigate('/(app)/(tabs)/dashboard')} />
            
            <NavItem
              icon="package-variant-closed"
              label="Products & Inventory"
              route="/(app)/(tabs)/products"
              isActive={pathname.includes('/products')}
              onPress={() => handleNavigate('/(app)/(tabs)/products')} />
            
            <NavItem
              icon="point-of-sale"
              label="Sales & Invoices"
              route="/(app)/(tabs)/sales"
              isActive={pathname.includes('/sales')}
              onPress={() => handleNavigate('/(app)/(tabs)/sales')} />
            
            <NavItem
              icon="barcode-scan"
              label="Barcode Scanner"
              route="/(app)/barcode-scanner"
              badge="Quick"
              badgeColor="#6366f1"
              onPress={() => handleNavigate('/(app)/barcode-scanner')} />
            

            {/* Inventory Operations */}
            <Text style={styles.sectionHeading}>MANAGEMENT</Text>
            <NavItem
              icon="tag-multiple-outline"
              label="Categories"
              route="/(app)/categories"
              isActive={pathname.includes('/categories')}
              onPress={() => handleNavigate('/(app)/categories')} />
            
            <NavItem
              icon="truck-delivery-outline"
              label="Suppliers"
              route="/(app)/suppliers"
              isActive={pathname.includes('/suppliers')}
              onPress={() => handleNavigate('/(app)/suppliers')} />
            
            <NavItem
              icon="shopping-outline"
              label="Purchases (PO)"
              route="/(app)/purchases"
              isActive={pathname.includes('/purchases')}
              onPress={() => handleNavigate('/(app)/purchases')} />
            
            <NavItem
              icon="tune-vertical"
              label="Stock Adjustments"
              route="/(app)/stock-adjustments"
              isActive={pathname.includes('/stock-adjustments')}
              onPress={() => handleNavigate('/(app)/stock-adjustments')} />
            

            {/* Analytics */}
            <Text style={styles.sectionHeading}>ANALYTICS & REPORTS</Text>
            <NavItem
              icon="chart-timeline-variant-shimmer"
              label="Reports & Profit"
              route="/(app)/(tabs)/reports"
              isActive={pathname.includes('/reports')}
              onPress={() => handleNavigate('/(app)/(tabs)/reports')} />
            

            {/* Preferences */}
            <Text style={styles.sectionHeading}>ACCOUNT & SETTINGS</Text>
            <NavItem
              icon="cog-outline"
              label="Settings"
              route="/(app)/settings"
              isActive={pathname.includes('/settings')}
              onPress={() => handleNavigate('/(app)/settings')} />
            
            <NavItem
              icon="account-circle-outline"
              label="My Profile"
              route="/(app)/profile"
              isActive={pathname.includes('/profile')}
              onPress={() => handleNavigate('/(app)/profile')} />
            

            {/* Sign Out */}
            <View style={{ marginTop: 14 }}>
              <NavItem
                icon="logout"
                label="Sign Out"
                route=""
                isDestructive
                onPress={handleLogout} />
              
            </View>
          </ScrollView>

          {/* Drawer Footer */}
          <View style={styles.footer}>
            <View style={styles.statusRow}>
              <View
                style={[
                styles.statusDot,
                { backgroundColor: isOnline ? '#16a34a' : '#dc2626' }]
                } />
              
              <Text style={styles.statusText}>
                {isOnline ? 'Online System Active' : 'Offline Mode'}
              </Text>
            </View>
            <Text style={styles.versionText}>StockMate v1.0.0 • SDK 58</Text>
          </View>
        </View>
      </View>
    </Modal>);

}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: 'row'
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.5)'
  },
  drawerContainer: {
    width: DRAWER_WIDTH,
    backgroundColor: '#ffffff',
    borderTopRightRadius: 24,
    borderBottomRightRadius: 24,
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: { width: 6, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    flex: 1
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    backgroundColor: '#ffffff'
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16
  },
  logoBadge: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    elevation: 3,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 5
  },
  brandTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
    letterSpacing: -0.3
  },
  brandTag: {
    color: colors.primary,
    fontWeight: '600',
    fontSize: 11,
    marginTop: 1
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center'
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0'
  },
  userName: {
    fontWeight: '700',
    color: '#0f172a',
    fontSize: 14
  },
  userEmail: {
    color: '#64748b',
    fontSize: 11,
    marginTop: 2
  },
  roleChip: {
    backgroundColor: '#ede9fe',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6
  },
  roleChipText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primary
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 24
  },
  sectionHeading: {
    fontSize: 11,
    fontWeight: '700',
    color: '#94a3b8',
    letterSpacing: 1,
    marginHorizontal: 8,
    marginTop: 18,
    marginBottom: 6
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginVertical: 2
  },
  navItemActive: {
    backgroundColor: `${colors.primary}12`
  },
  navItemDestructive: {
    backgroundColor: '#fff1f2'
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#f8fafc',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#f1f5f9'
  },
  navLabel: {
    flex: 1,
    fontWeight: '600',
    color: '#1e293b',
    fontSize: 14
  },
  navLabelActive: {
    fontWeight: '700',
    color: colors.primary
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#ffffff'
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    backgroundColor: '#ffffff'
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4
  },
  statusText: {
    color: '#64748b',
    fontWeight: '600',
    fontSize: 12,
    flex: 1
  },
  versionText: {
    fontSize: 11,
    color: '#94a3b8',
    marginTop: 4
  }
});
import React from 'react';
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert } from
'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/store/authStore';
import { colors, spacing } from '@/constants/theme';








function MenuItem({ title, subtitle, onPress, isDestructive }) {
  return (
    <TouchableOpacity
      style={styles.menuItem}
      onPress={onPress}
      activeOpacity={0.7}>
      
      <View style={{ flex: 1 }}>
        <Text style={[styles.menuTitle, isDestructive && { color: colors.error }]}>
          {title}
        </Text>
        {subtitle ? <Text style={styles.menuSubtitle}>{subtitle}</Text> : null}
      </View>
      <Text style={styles.menuChevron}>›</Text>
    </TouchableOpacity>);

}

export default function MoreScreen() {
  const router = useRouter();
  const { user, logout, hasPermission } = useAuthStore();

  const handleLogout = () => {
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
  };

  const initial = (user?.name?.[0] ?? 'U').toUpperCase();

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>More</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* User Card */}
        <TouchableOpacity
          style={styles.profileCard}
          onPress={() => router.push('/(app)/profile')}
          activeOpacity={0.8}>
          
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initial}</Text>
          </View>
          <View style={{ flex: 1, marginLeft: 14 }}>
            <Text style={styles.userName}>{user?.name ?? 'User'}</Text>
            <Text style={styles.userEmail}>{user?.email ?? ''}</Text>
            <View style={styles.roleBadge}>
              <Text style={styles.roleText}>{(user?.role ?? 'staff').toUpperCase()}</Text>
            </View>
          </View>
          <Text style={styles.menuChevron}>›</Text>
        </TouchableOpacity>

        {/* Section: Inventory */}
        <Text style={styles.sectionHeader}>INVENTORY</Text>
        <View style={styles.sectionCard}>
          {hasPermission('categories.view') &&
          <>
              <MenuItem
              title="Categories"
              subtitle="Manage product categories"
              onPress={() => router.push('/(app)/categories')} />
            
              <View style={styles.divider} />
            </>
          }
          {hasPermission('suppliers.view') &&
          <>
              <MenuItem
              title="Suppliers"
              subtitle="Manage vendors & contacts"
              onPress={() => router.push('/(app)/suppliers')} />
            
              <View style={styles.divider} />
            </>
          }
          {hasPermission('purchases.view') &&
          <>
              <MenuItem
              title="Purchases"
              subtitle="Purchase orders & stock intake"
              onPress={() => router.push('/(app)/purchases')} />
            
              <View style={styles.divider} />
            </>
          }
          {hasPermission('stock.adjust') &&
          <>
              <MenuItem
              title="Stock Adjustments"
              subtitle="Inventory corrections & audit"
              onPress={() => router.push('/(app)/stock-adjustments')} />
            
              <View style={styles.divider} />
            </>
          }
          <MenuItem
            title="Barcode Scanner"
            subtitle="Quick scan via camera"
            onPress={() => router.push('/(app)/barcode-scanner')} />
          
        </View>

        {/* Section: Administration */}
        <Text style={styles.sectionHeader}>ADMINISTRATION</Text>
        <View style={styles.sectionCard}>
          {hasPermission('settings.view') &&
          <>
              <MenuItem
              title="Settings"
              subtitle="Preferences & app configuration"
              onPress={() => router.push('/(app)/settings')} />
            
              <View style={styles.divider} />
            </>
          }
          <MenuItem
            title="Sign Out"
            subtitle="Logout of your account"
            onPress={handleLogout}
            isDestructive />
          
        </View>
      </ScrollView>
    </SafeAreaView>);

}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: {
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9'
  },
  headerTitle: { fontSize: 20, fontWeight: '800', color: '#0f172a' },
  scroll: { padding: spacing.md, paddingBottom: 60 },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    marginBottom: 20
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center'
  },
  avatarText: { fontSize: 20, fontWeight: '800', color: '#ffffff' },
  userName: { fontSize: 16, fontWeight: '700', color: '#0f172a' },
  userEmail: { fontSize: 12, color: '#64748b', marginTop: 2 },
  roleBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#ede9fe',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginTop: 6
  },
  roleText: { fontSize: 10, fontWeight: '700', color: colors.primary },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '700',
    color: '#94a3b8',
    letterSpacing: 0.8,
    marginBottom: 8,
    marginLeft: 4
  },
  sectionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    marginBottom: 20,
    overflow: 'hidden'
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14
  },
  menuTitle: { fontSize: 15, fontWeight: '600', color: '#0f172a' },
  menuSubtitle: { fontSize: 12, color: '#64748b', marginTop: 2 },
  menuChevron: { fontSize: 22, color: '#cbd5e1', fontWeight: '300' },
  divider: { height: 1, backgroundColor: '#f8fafc', marginLeft: 16 }
});
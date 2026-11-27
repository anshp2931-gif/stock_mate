import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Alert,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl } from
'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { purchaseService } from '@/services/api/resourceServices';
import { useAuthStore } from '@/store/authStore';
import { colors, spacing } from '@/constants/theme';


const STATUS_COLORS = {
  draft: '#94a3b8',
  ordered: '#3b82f6',
  partial: '#f59e0b',
  received: '#22c55e',
  cancelled: '#ef4444'
};

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function PurchaseCard({
  purchase,
  onPress



}) {
  const statusColor = STATUS_COLORS[purchase.status] ?? '#94a3b8';
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.75}>
      <View style={styles.cardRow}>
        <View style={styles.cardInfo}>
          <Text style={styles.purchaseNum}>#{purchase.purchaseNumber}</Text>
          <Text style={styles.supplierName}>{purchase.supplier?.name ?? 'Unknown supplier'}</Text>
          <Text style={styles.dateText}>{formatDate(String(purchase.orderDate))}</Text>
          <View style={[styles.statusBadge, { backgroundColor: `${statusColor}20` }]}>
            <Text style={[styles.statusText, { color: statusColor }]}>
              {purchase.status.charAt(0).toUpperCase() + purchase.status.slice(1)}
            </Text>
          </View>
        </View>
        <View style={styles.cardRight}>
          <Text style={styles.amount}>₹{purchase.totalAmount.toLocaleString('en-IN')}</Text>
          <Text style={styles.itemCount}>{purchase.items?.length ?? 0} items</Text>
        </View>
      </View>
    </TouchableOpacity>);

}

export default function PurchasesScreen() {
  const router = useRouter();
  const { hasPermission } = useAuthStore();
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadPurchases = useCallback(async () => {
    try {
      const res = await purchaseService.getAll({ limit: 20 });
      setPurchases(res.data ?? []);
    } catch {
      Alert.alert('Error', 'Failed to load purchases');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadPurchases();
  }, [loadPurchases]);

  if (loading) {
    return (
      <SafeAreaView edges={['top']} style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backArrow}>‹</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Purchases</Text>
        </View>
        <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} />
      </SafeAreaView>);

  }

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={styles.title}>Purchases</Text>
          <Text style={styles.subtitle}>Purchase orders & stock intake</Text>
        </View>
      </View>

      <FlatList
        data={purchases}
        keyExtractor={(item, index) => item?.id || item?._id?.toString() || `purch-${index}`}
        renderItem={({ item }) => {
          const purchId = item.id || item._id?.toString();
          return (
            <PurchaseCard
              purchase={item}
              onPress={() => router.push(`/(app)/purchase/${purchId}`)} />);


        }}
        contentContainerStyle={styles.list}
        refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            void loadPurchases();
          }}
          colors={[colors.primary]} />

        }
        ListEmptyComponent={<Text style={styles.empty}>No purchases found</Text>} />
      

      {hasPermission('purchases.create') &&
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/(app)/purchase/new')}>
        
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>
      }
    </SafeAreaView>);

}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9'
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#f8fafc',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0'
  },
  backArrow: { fontSize: 24, color: '#0f172a', lineHeight: 28, marginTop: -2 },
  title: { fontSize: 18, fontWeight: '800', color: '#0f172a' },
  subtitle: { fontSize: 11, color: '#64748b' },
  list: { padding: spacing.md, gap: 10, paddingBottom: 100 },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2
  },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between' },
  cardInfo: { flex: 1, gap: 4 },
  purchaseNum: { fontSize: 15, fontWeight: '700', color: '#0f172a' },
  supplierName: { fontSize: 13, color: '#64748b' },
  dateText: { fontSize: 12, color: '#94a3b8' },
  statusBadge: { alignSelf: 'flex-start', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2, marginTop: 2 },
  statusText: { fontSize: 11, fontWeight: '600' },
  cardRight: { alignItems: 'flex-end', justifyContent: 'center' },
  amount: { fontSize: 17, fontWeight: '800', color: colors.primary },
  itemCount: { fontSize: 11, color: '#94a3b8', marginTop: 4 },
  empty: { textAlign: 'center', marginTop: 60, color: '#94a3b8', fontSize: 15 },
  fab: {
    position: 'absolute',
    right: spacing.md,
    bottom: spacing.md,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8
  },
  fabText: { fontSize: 28, color: '#fff', lineHeight: 32, marginTop: -2 }
});
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert } from
'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { purchaseService } from '@/services/api/resourceServices';
import { colors } from '@/constants/theme';


const STATUS_COLORS = {
  draft: { bg: '#f1f5f9', text: '#64748b' },
  ordered: { bg: '#dbeafe', text: '#2563eb' },
  partial: { bg: '#fef3c7', text: '#d97706' },
  received: { bg: '#dcfce7', text: '#16a34a' },
  cancelled: { bg: '#fee2e2', text: '#dc2626' }
};

export default function PurchaseDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const [purchase, setPurchase] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadPurchase = useCallback(async () => {
    if (!id) return;
    try {
      const data = await purchaseService.getById(id);
      setPurchase(data);
    } catch {
      Alert.alert('Error', 'Failed to load purchase details');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadPurchase();
  }, [loadPurchase]);

  if (loading || !purchase) {
    return (
      <SafeAreaView edges={['top']} style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <MaterialCommunityIcons name="chevron-left" size={28} color="#0f172a" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Purchase Order</Text>
        </View>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading purchase details...</Text>
        </View>
      </SafeAreaView>);

  }

  const status = purchase.status || 'ordered';
  const statusStyle = STATUS_COLORS[status] || STATUS_COLORS.ordered;
  const supplierName = purchase.supplierId?.name || purchase.supplier?.name || 'Direct Supplier';
  const supplierPhone = purchase.supplierId?.phone || purchase.supplier?.phone || '';

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <MaterialCommunityIcons name="chevron-left" size={28} color="#0f172a" />
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 6 }}>
          <Text style={styles.headerTitle}>PO #{purchase.purchaseNumber}</Text>
          <Text style={styles.headerSubtitle}>
            {new Date(purchase.orderDate || purchase.createdAt || Date.now()).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric'
            })}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
          <Text style={[styles.statusText, { color: statusStyle.text }]}>
            {status.toUpperCase()}
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Supplier Info */}
        <Text style={styles.sectionTitle}>SUPPLIER DETAILS</Text>
        <View style={styles.card}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Supplier Name</Text>
            <Text style={styles.infoValue}>{supplierName}</Text>
          </View>
          {supplierPhone ?
          <>
              <View style={styles.divider} />
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Phone</Text>
                <Text style={styles.infoValue}>{supplierPhone}</Text>
              </View>
            </> :
          null}
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Order Status</Text>
            <Text style={[styles.infoValue, { color: statusStyle.text, textTransform: 'capitalize' }]}>
              {status}
            </Text>
          </View>
        </View>

        {/* Items List */}
        <Text style={styles.sectionTitle}>ORDERED ITEMS ({purchase.items?.length ?? 0})</Text>
        <View style={styles.card}>
          {(purchase.items ?? []).map((item, index) => {
            const pName = item.productId?.name || item.product?.name || `Item ${index + 1}`;
            const uCost = Number(item.unitCost ?? 0);
            const qty = Number(item.quantity ?? 1);
            const total = Number(item.totalCost ?? uCost * qty);

            return (
              <View key={item.id || item._id?.toString() || `pitem-${index}`}>
                <View style={styles.itemRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemName}>{pName}</Text>
                    <Text style={styles.itemMeta}>
                      ₹{uCost.toLocaleString('en-IN')} × {qty} units
                    </Text>
                  </View>
                  <Text style={styles.itemTotal}>₹{total.toLocaleString('en-IN')}</Text>
                </View>
                {index < (purchase.items?.length ?? 0) - 1 && <View style={styles.divider} />}
              </View>);

          })}
        </View>

        {/* Cost Summary */}
        <Text style={styles.sectionTitle}>PAYMENT SUMMARY</Text>
        <View style={styles.card}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Subtotal</Text>
            <Text style={styles.infoValue}>₹{Number(purchase.subtotal ?? 0).toLocaleString('en-IN')}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Tax Amount</Text>
            <Text style={styles.infoValue}>₹{Number(purchase.taxAmount ?? 0).toLocaleString('en-IN')}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.totalLabel}>Total PO Amount</Text>
            <Text style={styles.totalValue}>₹{Number(purchase.totalAmount ?? 0).toLocaleString('en-IN')}</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>);

}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9'
  },
  backButton: { padding: 4, marginRight: 4 },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#0f172a' },
  headerSubtitle: { fontSize: 11, color: '#64748b', marginTop: 2 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  statusText: { fontSize: 11, fontWeight: '800' },
  scroll: { padding: 16, paddingBottom: 40 },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#94a3b8',
    letterSpacing: 0.8,
    marginTop: 18,
    marginBottom: 8,
    marginLeft: 4
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6
  },
  infoLabel: { fontSize: 13, color: '#64748b', fontWeight: '500' },
  infoValue: { fontSize: 13, color: '#0f172a', fontWeight: '600' },
  divider: { height: 1, backgroundColor: '#f1f5f9', marginVertical: 6 },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6
  },
  itemName: { fontSize: 14, fontWeight: '700', color: '#0f172a' },
  itemMeta: { fontSize: 12, color: '#64748b', marginTop: 2 },
  itemTotal: { fontSize: 14, fontWeight: '700', color: '#0f172a' },
  totalLabel: { fontSize: 16, fontWeight: '800', color: '#0f172a' },
  totalValue: { fontSize: 18, fontWeight: '900', color: colors.primary },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  loadingText: { fontSize: 13, color: '#64748b' }
});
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
import { saleService } from '@/services/api/resourceServices';
import { colors } from '@/constants/theme';


export default function SaleDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const [sale, setSale] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSale = useCallback(async () => {
    if (!id) return;
    try {
      const data = await saleService.getById(id);
      setSale(data);
    } catch {
      Alert.alert('Error', 'Failed to load sale details');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadSale();
  }, [loadSale]);

  if (loading || !sale) {
    return (
      <SafeAreaView edges={['top']} style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <MaterialCommunityIcons name="chevron-left" size={28} color="#0f172a" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Invoice Details</Text>
        </View>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading invoice...</Text>
        </View>
      </SafeAreaView>);

  }

  const statusColor =
  sale.status === 'completed' ?
  { bg: '#dcfce7', text: '#16a34a' } :
  sale.status === 'cancelled' ?
  { bg: '#fee2e2', text: '#dc2626' } :
  { bg: '#fef3c7', text: '#d97706' };

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <MaterialCommunityIcons name="chevron-left" size={28} color="#0f172a" />
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 6 }}>
          <Text style={styles.headerTitle}>Invoice #{sale.saleNumber}</Text>
          <Text style={styles.headerSubtitle}>
            {new Date(sale.saleDate || sale.createdAt || Date.now()).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: statusColor.bg }]}>
          <Text style={[styles.statusText, { color: statusColor.text }]}>
            {(sale.status || 'completed').toUpperCase()}
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Customer & Payment Info Card */}
        <View style={styles.card}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Customer</Text>
            <Text style={styles.infoValue}>{sale.customerName || 'Walk-in Customer'}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Payment Method</Text>
            <Text style={[styles.infoValue, { textTransform: 'uppercase' }]}>
              {sale.paymentMethod || 'CASH'}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Paid Amount</Text>
            <Text style={styles.infoValue}>₹{Number(sale.paidAmount ?? sale.totalAmount).toLocaleString('en-IN')}</Text>
          </View>
        </View>

        {/* Items List */}
        <Text style={styles.sectionTitle}>ITEMS PURCHASED ({sale.items?.length ?? 0})</Text>
        <View style={styles.card}>
          {(sale.items ?? []).map((item, index) => {
            const pName = item.productName || item.product?.name || `Item ${index + 1}`;
            const pSku = item.sku || item.product?.sku || '';
            const uPrice = Number(item.unitPrice ?? 0);
            const qty = Number(item.quantity ?? 1);
            const total = Number(item.totalPrice ?? uPrice * qty);

            return (
              <View key={item.id || item._id?.toString() || `item-${index}`}>
                <View style={styles.itemRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemName}>{pName}</Text>
                    <Text style={styles.itemMeta}>
                      {pSku ? `SKU: ${pSku} • ` : ''}₹{uPrice.toLocaleString('en-IN')} × {qty}
                    </Text>
                  </View>
                  <Text style={styles.itemTotal}>₹{total.toLocaleString('en-IN')}</Text>
                </View>
                {index < (sale.items?.length ?? 0) - 1 && <View style={styles.divider} />}
              </View>);

          })}
        </View>

        {/* Bill Summary */}
        <Text style={styles.sectionTitle}>BILL SUMMARY</Text>
        <View style={styles.card}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Subtotal</Text>
            <Text style={styles.infoValue}>₹{Number(sale.subtotal ?? 0).toLocaleString('en-IN')}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>GST / Tax</Text>
            <Text style={styles.infoValue}>₹{Number(sale.taxAmount ?? 0).toLocaleString('en-IN')}</Text>
          </View>
          {Number(sale.discountAmount ?? 0) > 0 &&
          <>
              <View style={styles.divider} />
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Discount</Text>
                <Text style={[styles.infoValue, { color: '#16a34a' }]}>
                  -₹{Number(sale.discountAmount).toLocaleString('en-IN')}
                </Text>
              </View>
            </>
          }
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.totalValue}>₹{Number(sale.totalAmount ?? 0).toLocaleString('en-IN')}</Text>
          </View>
        </View>

        {sale.notes ?
        <View style={[styles.card, { marginTop: 12 }]}>
            <Text style={styles.infoLabel}>Notes</Text>
            <Text style={[styles.infoValue, { marginTop: 4 }]}>{sale.notes}</Text>
          </View> :
        null}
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
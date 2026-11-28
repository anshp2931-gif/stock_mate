import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  StyleSheet,
  Alert,
  TouchableOpacity,
  ActivityIndicator } from
'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { stockService, productService } from '@/services/api/resourceServices';
import { useAuthStore } from '@/store/authStore';
import { colors, spacing } from '@/constants/theme';




export default function StockAdjustmentsScreen() {
  const router = useRouter();
  const { productId: initProductId } = useLocalSearchParams();
  const { hasPermission } = useAuthStore();

  // Form state
  const [productSearch, setProductSearch] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [quantity, setQuantity] = useState('1');
  const [adjustType, setAdjustType] = useState('increase');
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Data
  const [products, setProducts] = useState([]);
  const [movements, setMovements] = useState([]);
  const [loadingMovements, setLoadingMovements] = useState(true);
  const [showDropdown, setShowDropdown] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [prodRes, movRes] = await Promise.all([
      productService.getAll({ limit: 500 }),
      stockService.getMovements({ limit: 15, sortBy: 'createdAt', sortOrder: 'desc' })]
      );
      setProducts(prodRes.data ?? []);
      setMovements(movRes.data ?? []);
      // Pre-select if productId passed
      if (initProductId) {
        const found = (prodRes.data ?? []).find((p) => p.id === initProductId);
        if (found) {
          setSelectedProduct(found);
          setProductSearch(found.name);
        }
      }
    } catch {
      Alert.alert('Error', 'Failed to load data');
    } finally {
      setLoadingMovements(false);
    }
  }, [initProductId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filteredProducts = products.filter((p) =>
  p.name.toLowerCase().includes(productSearch.toLowerCase())
  );

  const handleSubmit = async () => {
    if (!selectedProduct) {
      Alert.alert('Required', 'Please select a product');
      return;
    }
    const qty = parseInt(quantity, 10);
    if (!qty || qty <= 0) {
      Alert.alert('Required', 'Enter a valid quantity');
      return;
    }
    if (!reason.trim()) {
      Alert.alert('Required', 'Please enter a reason');
      return;
    }
    if (!hasPermission('stock.adjust')) {
      Alert.alert('Permission Denied', 'You cannot adjust stock');
      return;
    }
    setSubmitting(true);
    try {
      await stockService.adjust({
        productId: selectedProduct.id,
        quantity: qty,
        type: adjustType,
        reason: reason.trim(),
        notes: notes.trim() || undefined
      });
      Alert.alert('Success', 'Stock adjusted successfully');
      setSelectedProduct(null);
      setProductSearch('');
      setQuantity('1');
      setReason('');
      setNotes('');
      setAdjustType('increase');
      void loadData();
    } catch {
      Alert.alert('Error', 'Failed to adjust stock');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={styles.title}>Stock Adjustments</Text>
          <Text style={styles.subtitle}>Audit & inventory corrections</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {hasPermission('stock.adjust') &&
        <View style={styles.card}>
            <Text style={styles.sectionTitle}>New Adjustment</Text>

            {/* Product search */}
            <Text style={styles.label}>Product</Text>
            <TextInput
            style={styles.input}
            placeholder="Search product name..."
            placeholderTextColor="#94a3b8"
            value={productSearch}
            onChangeText={(t) => {
              setProductSearch(t);
              setSelectedProduct(null);
              setShowDropdown(true);
            }}
            onFocus={() => setShowDropdown(true)} />
          
            {showDropdown && productSearch.length > 0 && filteredProducts.length > 0 &&
          <View style={styles.dropdown}>
                {filteredProducts.slice(0, 5).map((p) =>
            <TouchableOpacity
              key={p.id || p._id?.toString() || p.sku}
              style={styles.dropdownItem}
              onPress={() => {
                setSelectedProduct(p);
                setProductSearch(p.name);
                setShowDropdown(false);
              }}>
              
                    <Text style={styles.dropdownName}>{p.name}</Text>
                    <Text style={styles.dropdownStock}>Stock: {p.currentStock} {p.unit}</Text>
                  </TouchableOpacity>
            )}
              </View>
          }

            {selectedProduct &&
          <View style={styles.selectedProduct}>
                <Text style={styles.selectedName}>{selectedProduct.name}</Text>
                <Text style={styles.selectedStock}>
                  Current: {selectedProduct.currentStock} {selectedProduct.unit}
                </Text>
              </View>
          }

            {/* Adjust type */}
            <Text style={styles.label}>Adjustment Type</Text>
            <View style={styles.typeRow}>
              {['increase', 'decrease', 'set'].map((t) =>
            <TouchableOpacity
              key={t}
              style={[styles.typeBtn, adjustType === t && styles.typeBtnActive]}
              onPress={() => setAdjustType(t)}>
              
                  <Text style={[styles.typeBtnText, adjustType === t && styles.typeBtnTextActive]}>
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </Text>
                </TouchableOpacity>
            )}
            </View>

            {/* Quantity */}
            <Text style={styles.label}>Quantity</Text>
            <TextInput
            style={styles.input}
            placeholder="Enter quantity"
            placeholderTextColor="#94a3b8"
            value={quantity}
            onChangeText={setQuantity}
            keyboardType="numeric" />
          

            {/* Reason */}
            <Text style={styles.label}>Reason *</Text>
            <TextInput
            style={styles.input}
            placeholder="e.g. Damaged goods, Stock count"
            placeholderTextColor="#94a3b8"
            value={reason}
            onChangeText={setReason} />
          

            {/* Notes */}
            <Text style={styles.label}>Notes (optional)</Text>
            <TextInput
            style={[styles.input, styles.multiline]}
            placeholder="Additional notes..."
            placeholderTextColor="#94a3b8"
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3} />
          

            <TouchableOpacity
            style={[styles.submitBtn, submitting && { opacity: 0.6 }]}
            onPress={handleSubmit}
            disabled={submitting}>
            
              {submitting ?
            <ActivityIndicator color="#fff" /> :

            <Text style={styles.submitBtnText}>Apply Adjustment</Text>
            }
            </TouchableOpacity>
          </View>
        }

        {/* Recent movements */}
        <Text style={styles.recentTitle}>Recent Movements</Text>
        {loadingMovements ?
        <ActivityIndicator color={colors.primary} /> :
        movements.length === 0 ?
        <Text style={styles.empty}>No movements yet</Text> :

        movements.map((m) => {
          const isIn = ['purchase', 'return', 'adjustment_increase'].includes(m.type);
          return (
            <View key={m.id || m._id?.toString() || String(m.createdAt)} style={styles.movementCard}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.movementType}>
                    {m.type.charAt(0).toUpperCase() + m.type.slice(1).replace(/_/g, ' ')}
                  </Text>
                  <Text style={styles.movementProduct}>{m.product?.name ?? m.productId}</Text>
                  {m.notes ? <Text style={styles.movementNotes}>{m.notes}</Text> : null}
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={[styles.movementQty, { color: isIn ? colors.success : colors.error }]}>
                    {isIn ? '+' : '-'}{Math.abs(m.quantity)}
                  </Text>
                  <Text style={styles.movementRange}>
                    {m.previousStock} → {m.newStock}
                  </Text>
                </View>
              </View>);

        })
        }
      </ScrollView>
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
  scroll: { padding: spacing.md, paddingBottom: 60 },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    elevation: 2,
    marginBottom: spacing.md
  },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#0f172a', marginBottom: 14 },
  label: { fontSize: 12, fontWeight: '600', color: '#475569', marginBottom: 6, marginTop: 12 },
  input: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: '#0f172a',
    backgroundColor: '#f8fafc'
  },
  multiline: { height: 80, textAlignVertical: 'top' },
  dropdown: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    backgroundColor: '#fff',
    marginTop: 4,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4
  },
  dropdownItem: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9'
  },
  dropdownName: { fontSize: 14, fontWeight: '600', color: '#0f172a' },
  dropdownStock: { fontSize: 11, color: '#64748b', marginTop: 2 },
  selectedProduct: {
    backgroundColor: '#eff6ff',
    borderRadius: 10,
    padding: 12,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#bfdbfe'
  },
  selectedName: { fontSize: 14, fontWeight: '700', color: '#1e40af' },
  selectedStock: { fontSize: 12, color: '#3b82f6', marginTop: 2 },
  typeRow: { flexDirection: 'row', gap: 8 },
  typeBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
    backgroundColor: '#f8fafc'
  },
  typeBtnActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  typeBtnText: { fontSize: 13, fontWeight: '600', color: '#64748b' },
  typeBtnTextActive: { color: '#ffffff' },
  submitBtn: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 16
  },
  submitBtnText: { fontSize: 15, fontWeight: '700', color: '#ffffff' },
  recentTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 10
  },
  movementCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#f1f5f9'
  },
  movementType: { fontSize: 14, fontWeight: '600', color: '#0f172a' },
  movementProduct: { fontSize: 12, color: '#64748b', marginTop: 2 },
  movementNotes: { fontSize: 11, color: '#94a3b8', marginTop: 2 },
  movementQty: { fontSize: 17, fontWeight: '800' },
  movementRange: { fontSize: 11, color: '#94a3b8', marginTop: 2 },
  empty: { textAlign: 'center', color: '#94a3b8', marginTop: 20, fontSize: 14 }
});
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator } from
'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { productService, supplierService, purchaseService } from '@/services/api/resourceServices';
import { colors } from '@/constants/theme';


export default function NewPurchaseScreen() {
  const router = useRouter();

  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedSupplierId, setSelectedSupplierId] = useState('');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [quantity, setQuantity] = useState('10');
  const [unitCost, setUnitCost] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const [supRes, prodRes] = await Promise.all([
        supplierService.getAll({ limit: 50 }),
        productService.getAll({ limit: 50 })]
        );
        const sList = supRes.data || [];
        const pList = prodRes.data || [];
        setSuppliers(sList);
        setProducts(pList);
        if (sList.length > 0) setSelectedSupplierId(sList[0].id || sList[0]._id?.toString());
        if (pList.length > 0) {
          const first = pList[0];
          setSelectedProductId(first.id || first._id?.toString());
          setUnitCost(String(first.costPrice || ''));
        }
      } catch {
        Alert.alert('Error', 'Failed to load suppliers and products');
      } finally {
        setLoading(false);
      }
    }
    void loadData();
  }, []);

  const handleProductSelect = (pId) => {
    setSelectedProductId(pId);
    const prod = products.find((p) => (p.id || p._id?.toString()) === pId);
    if (prod) {
      setUnitCost(String(prod.costPrice || ''));
    }
  };

  const handleSubmit = async () => {
    if (!selectedSupplierId) {
      Alert.alert('Validation', 'Please select a supplier');
      return;
    }
    if (!selectedProductId) {
      Alert.alert('Validation', 'Please select a product');
      return;
    }
    const qty = Number(quantity);
    const cost = Number(unitCost);
    if (!qty || qty <= 0) {
      Alert.alert('Validation', 'Quantity must be at least 1');
      return;
    }
    if (isNaN(cost) || cost < 0) {
      Alert.alert('Validation', 'Please enter a valid unit cost');
      return;
    }

    setSubmitting(true);
    try {
      await purchaseService.create({
        supplierId: selectedSupplierId,
        status: 'received',
        orderDate: new Date().toISOString(),
        items: [
        {
          id: '',
          purchaseId: '',
          productId: selectedProductId,
          quantity: qty,
          unitCost: cost,
          totalCost: qty * cost,
          receivedQuantity: qty
        }],

        subtotal: qty * cost,
        taxAmount: Number((qty * cost * 0.18).toFixed(2)),
        discountAmount: 0,
        totalAmount: Number((qty * cost * 1.18).toFixed(2)),
        paidAmount: Number((qty * cost * 1.18).toFixed(2)),
        notes: notes.trim() || undefined,
        createdBy: ''
      });

      Alert.alert('Success', 'Purchase order recorded successfully!', [
      { text: 'OK', onPress: () => router.back() }]
      );
    } catch (err) {
      Alert.alert('Error', err?.message || 'Failed to create purchase order');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView edges={['top']} style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <MaterialCommunityIcons name="chevron-left" size={28} color="#0f172a" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>New Purchase</Text>
        </View>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>);

  }

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <MaterialCommunityIcons name="chevron-left" size={28} color="#0f172a" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>New Purchase Order</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Supplier Selection */}
        <Text style={styles.label}>Select Supplier</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
          {suppliers.map((s) => {
            const sId = s.id || s._id?.toString();
            const isSelected = selectedSupplierId === sId;
            return (
              <TouchableOpacity
                key={sId}
                style={[styles.chip, isSelected && styles.chipActive]}
                onPress={() => setSelectedSupplierId(sId)}>
                
                <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>{s.name}</Text>
              </TouchableOpacity>);

          })}
        </ScrollView>

        {/* Product Selection */}
        <Text style={[styles.label, { marginTop: 16 }]}>Select Product</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
          {products.map((p) => {
            const pId = p.id || p._id?.toString();
            const isSelected = selectedProductId === pId;
            return (
              <TouchableOpacity
                key={pId}
                style={[styles.chip, isSelected && styles.chipActive]}
                onPress={() => handleProductSelect(pId)}>
                
                <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>{p.name}</Text>
              </TouchableOpacity>);

          })}
        </ScrollView>

        {/* Quantity */}
        <Text style={[styles.label, { marginTop: 16 }]}>Quantity</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={quantity}
          onChangeText={setQuantity}
          placeholder="e.g. 50"
          placeholderTextColor="#94a3b8" />
        

        {/* Unit Cost */}
        <Text style={[styles.label, { marginTop: 16 }]}>Unit Cost (₹)</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={unitCost}
          onChangeText={setUnitCost}
          placeholder="e.g. 150"
          placeholderTextColor="#94a3b8" />
        

        {/* Notes */}
        <Text style={[styles.label, { marginTop: 16 }]}>Notes (Optional)</Text>
        <TextInput
          style={[styles.input, { height: 70, textAlignVertical: 'top' }]}
          multiline
          value={notes}
          onChangeText={setNotes}
          placeholder="Order notes, PO reference, etc."
          placeholderTextColor="#94a3b8" />
        

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitBtn, submitting && { opacity: 0.7 }]}
          onPress={handleSubmit}
          disabled={submitting}>
          
          {submitting ?
          <ActivityIndicator color="#ffffff" /> :

          <Text style={styles.submitBtnText}>Record Purchase</Text>
          }
        </TouchableOpacity>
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
  backButton: { padding: 4, marginRight: 8 },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#0f172a' },
  scroll: { padding: 16, paddingBottom: 40 },
  label: { fontSize: 13, fontWeight: '700', color: '#334155', marginBottom: 8 },
  chipScroll: { flexDirection: 'row', marginBottom: 4 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginRight: 8
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary
  },
  chipText: { fontSize: 13, color: '#475569', fontWeight: '600' },
  chipTextActive: { color: '#ffffff', fontWeight: '700' },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    color: '#0f172a'
  },
  submitBtn: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 28
  },
  submitBtnText: { color: '#ffffff', fontSize: 16, fontWeight: '700' },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  loadingText: { fontSize: 13, color: '#64748b' }
});
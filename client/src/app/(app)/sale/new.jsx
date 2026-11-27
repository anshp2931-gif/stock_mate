import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
  TextInput,
  ActivityIndicator } from
'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { productService, saleService } from '@/services/api/resourceServices';
import { colors, spacing } from '@/constants/theme';







const PAYMENT_METHODS = ['cash', 'upi', 'card'];

export default function NewSaleScreen() {
  const router = useRouter();
  const [cart, setCart] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [customerName, setCustomerName] = useState('');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState('');

  const loadProducts = useCallback(async () => {
    try {
      const res = await productService.getAll({ limit: 100 });
      setProducts(res.data ?? []);
    } catch {
      Alert.alert('Error', 'Failed to load products');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  const addToCart = (product) => {
    if (product.currentStock <= 0) {
      Alert.alert('Out of Stock', 'This product has no available inventory.');
      return;
    }
    const prodId = product.id || product._id?.toString();
    setCart((prev) => {
      const existing = prev.find((i) => (i.product.id || i.product._id?.toString()) === prodId);
      if (existing) {
        if (existing.quantity >= product.currentStock) {
          Alert.alert('Stock limit', `Only ${product.currentStock} units available.`);
          return prev;
        }
        return prev.map((i) =>
        (i.product.id || i.product._id?.toString()) === prodId ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((i) => (i.product.id || i.product._id?.toString()) !== productId));
  };

  const updateQuantity = (productId, delta) => {
    setCart((prev) =>
    prev.
    map((i) => {
      const iProdId = i.product.id || i.product._id?.toString();
      if (iProdId === productId) {
        const nextQty = i.quantity + delta;
        if (nextQty > i.product.currentStock) {
          Alert.alert('Stock limit', `Only ${i.product.currentStock} units available.`);
          return i;
        }
        return { ...i, quantity: nextQty };
      }
      return i;
    }).
    filter((i) => i.quantity > 0)
    );
  };

  const subtotal = cart.reduce((acc, i) => acc + i.product.sellingPrice * i.quantity, 0);

  const handleCheckout = async () => {
    if (cart.length === 0) {
      Alert.alert('Empty Cart', 'Please add items before checking out.');
      return;
    }

    setSubmitting(true);
    try {
      await saleService.create({
        items: cart.map((i) => ({
          productId: i.product.id || i.product._id?.toString(),
          productName: i.product.name,
          sku: i.product.sku,
          quantity: i.quantity,
          unitPrice: i.product.sellingPrice,
          discount: 0,
          taxRate: i.product.taxRate || 0,
          totalPrice: i.product.sellingPrice * i.quantity
        })),
        customerName: customerName.trim() || undefined,
        paymentMethod,
        subtotal,
        taxAmount: 0,
        discountAmount: 0,
        totalAmount: subtotal,
        paidAmount: subtotal,
        change: 0,
        status: 'completed',
        saleDate: new Date().toISOString(),
        createdBy: 'user'
      });

      Alert.alert('Success', 'Sale completed successfully!', [
      { text: 'OK', onPress: () => router.replace('/(app)/(tabs)/sales') }]
      );
    } catch (err) {
      Alert.alert('Error', err?.message || 'Failed to complete sale');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredProducts = products.filter((p) =>
  p.name.toLowerCase().includes(search.toLowerCase()) ||
  p.sku.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          activeOpacity={0.7}>
          
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={styles.title}>New Sale (POS)</Text>
          <Text style={styles.subtitle}>Checkout items</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* Customer input */}
        <TextInput
          style={styles.input}
          placeholder="Customer Name (Optional)"
          placeholderTextColor="#94a3b8"
          value={customerName}
          onChangeText={setCustomerName} />
        

        {/* Cart Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Cart Items ({cart.length})</Text>

          {cart.length === 0 ?
          <Text style={styles.emptyCart}>No items added. Select products below.</Text> :

          cart.map(({ product, quantity }) =>
          <View key={product.id} style={styles.cartRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cartItemName}>{product.name}</Text>
                  <Text style={styles.cartItemSub}>
                    ₹{product.sellingPrice} × {quantity} = ₹{product.sellingPrice * quantity}
                  </Text>
                </View>

                <View style={styles.qtyControls}>
                  <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => updateQuantity(product.id, -1)}>
                
                    <Text style={styles.qtyBtnText}>−</Text>
                  </TouchableOpacity>
                  <Text style={styles.qtyValue}>{quantity}</Text>
                  <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => updateQuantity(product.id, 1)}>
                
                    <Text style={styles.qtyBtnText}>+</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                style={styles.removeBtn}
                onPress={() => removeFromCart(product.id)}>
                
                    <Text style={styles.removeBtnText}>✕</Text>
                  </TouchableOpacity>
                </View>
              </View>
          )
          }

          <View style={styles.divider} />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.totalAmount}>₹{subtotal.toLocaleString('en-IN')}</Text>
          </View>
        </View>

        {/* Payment Method */}
        <Text style={styles.sectionHeading}>Payment Method</Text>
        <View style={styles.payMethodsRow}>
          {PAYMENT_METHODS.map((m) =>
          <TouchableOpacity
            key={m}
            style={[styles.payMethodBtn, paymentMethod === m && styles.payMethodBtnActive]}
            onPress={() => setPaymentMethod(m)}>
            
              <Text
              style={[
              styles.payMethodText,
              paymentMethod === m && styles.payMethodTextActive]
              }>
              
                {m.toUpperCase()}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity
          style={[styles.checkoutBtn, (cart.length === 0 || submitting) && { opacity: 0.6 }]}
          onPress={handleCheckout}
          disabled={cart.length === 0 || submitting}
          activeOpacity={0.8}>
          
          {submitting ?
          <ActivityIndicator color="#ffffff" /> :

          <Text style={styles.checkoutBtnText}>Complete Sale (₹{subtotal})</Text>
          }
        </TouchableOpacity>

        {/* Available Products */}
        <Text style={[styles.sectionHeading, { marginTop: 24 }]}>Available Products</Text>
        <TextInput
          style={[styles.input, { marginBottom: 12 }]}
          placeholder="Search products..."
          placeholderTextColor="#94a3b8"
          value={search}
          onChangeText={setSearch} />
        

        {loading ?
        <ActivityIndicator color={colors.primary} /> :

        <View style={styles.productGrid}>
            {filteredProducts.map((p) =>
          <TouchableOpacity
            key={p.id || p._id?.toString()}
            style={styles.productTile}
            onPress={() => addToCart(p)}
            activeOpacity={0.7}>
            
                <Text style={styles.tileName} numberOfLines={1}>{p.name}</Text>
                <Text style={styles.tileStock}>Stock: {p.currentStock}</Text>
                <Text style={styles.tilePrice}>₹{p.sellingPrice}</Text>
              </TouchableOpacity>
          )}
          </View>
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
  content: { padding: spacing.md, paddingBottom: 60 },
  input: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: '#0f172a',
    backgroundColor: '#ffffff',
    marginBottom: 12
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    elevation: 2,
    marginBottom: 16
  },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#0f172a', marginBottom: 12 },
  emptyCart: { textAlign: 'center', color: '#94a3b8', paddingVertical: 16, fontSize: 13 },
  cartRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f8fafc'
  },
  cartItemName: { fontSize: 14, fontWeight: '600', color: '#0f172a' },
  cartItemSub: { fontSize: 12, color: '#64748b', marginTop: 2 },
  qtyControls: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center'
  },
  qtyBtnText: { fontSize: 16, fontWeight: '700', color: '#0f172a' },
  qtyValue: { fontSize: 14, fontWeight: '700', color: '#0f172a', minWidth: 20, textAlign: 'center' },
  removeBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#fee2e2',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4
  },
  removeBtnText: { fontSize: 12, fontWeight: '700', color: colors.error },
  divider: { height: 1, backgroundColor: '#f1f5f9', marginVertical: 12 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { fontSize: 15, fontWeight: '600', color: '#475569' },
  totalAmount: { fontSize: 20, fontWeight: '800', color: colors.primary },
  sectionHeading: { fontSize: 14, fontWeight: '700', color: '#0f172a', marginBottom: 10 },
  payMethodsRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  payMethodBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
    backgroundColor: '#ffffff'
  },
  payMethodBtnActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  payMethodText: { fontSize: 13, fontWeight: '700', color: '#64748b' },
  payMethodTextActive: { color: '#ffffff' },
  checkoutBtn: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center'
  },
  checkoutBtnText: { fontSize: 16, fontWeight: '700', color: '#ffffff' },
  productGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  productTile: {
    width: '48%',
    backgroundColor: '#ffffff',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    elevation: 1
  },
  tileName: { fontSize: 14, fontWeight: '600', color: '#0f172a' },
  tileStock: { fontSize: 12, color: '#94a3b8', marginTop: 4 },
  tilePrice: { fontSize: 15, fontWeight: '800', color: colors.primary, marginTop: 6 }
});
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
  ActivityIndicator } from
'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { productService } from '@/services/api/resourceServices';
import { useAuthStore } from '@/store/authStore';
import { colors, spacing } from '@/constants/theme';


export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { hasPermission } = useAuthStore();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  const loadProduct = useCallback(async () => {
    if (!id) return;
    try {
      const data = await productService.getById(id);
      setProduct(data);
    } catch {
      Alert.alert('Error', 'Failed to load product details');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadProduct();
  }, [loadProduct]);

  const handleDelete = () => {
    if (!id || !product) return;
    Alert.alert('Delete Product', `Are you sure you want to delete "${product.name}"?`, [
    { text: 'Cancel', style: 'cancel' },
    {
      text: 'Delete',
      style: 'destructive',
      onPress: async () => {
        setDeleting(true);
        try {
          await productService.delete(id);
          Alert.alert('Success', 'Product deleted successfully', [
          { text: 'OK', onPress: () => router.back() }]
          );
        } catch (err) {
          Alert.alert('Error', err?.message || 'Failed to delete product');
        } finally {
          setDeleting(false);
        }
      }
    }]
    );
  };

  if (loading || !product) {
    return (
      <SafeAreaView edges={['top']} style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backArrow}>‹</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Product Details</Text>
        </View>
        <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} />
      </SafeAreaView>);

  }

  const isLowStock = product.currentStock <= product.minimumStock;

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
          <Text style={styles.title}>Product Details</Text>
          <Text style={styles.subtitle}>SKU: {product.sku}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Main Card */}
        <View style={styles.card}>
          <View style={styles.topRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.productName}>{product.name}</Text>
              {product.barcode ?
              <Text style={styles.barcodeText}>Barcode: {product.barcode}</Text> :
              null}
            </View>
            <View
              style={[
              styles.stockBadge,
              { backgroundColor: isLowStock ? '#fee2e2' : '#dcfce7' }]
              }>
              
              <Text
                style={[
                styles.stockBadgeText,
                { color: isLowStock ? colors.error : colors.success }]
                }>
                
                {isLowStock ? 'Low Stock' : 'In Stock'}
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Stats Grid */}
          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Current Stock</Text>
              <Text style={[styles.statValue, { color: colors.primary }]}>
                {product.currentStock} {product.unit}
              </Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Min Stock</Text>
              <Text style={styles.statValue}>{product.minimumStock}</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Selling Price</Text>
              <Text style={[styles.statValue, { color: colors.success }]}>
                ₹{product.sellingPrice}
              </Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Cost Price</Text>
              <Text style={styles.statValue}>₹{product.costPrice}</Text>
            </View>
          </View>

          {product.description ?
          <>
              <View style={styles.divider} />
              <Text style={styles.descLabel}>Description</Text>
              <Text style={styles.descText}>{product.description}</Text>
            </> :
          null}
        </View>

        {/* Action Buttons */}
        <View style={styles.actions}>
          {hasPermission('stock.adjust') &&
          <TouchableOpacity
            style={styles.adjustBtn}
            onPress={() => router.push(`/(app)/stock-adjustments?productId=${product.id}`)}
            activeOpacity={0.8}>
            
              <Text style={styles.adjustBtnText}>Adjust Stock</Text>
            </TouchableOpacity>
          }

          {hasPermission('products.delete') &&
          <TouchableOpacity
            style={[styles.deleteBtn, deleting && { opacity: 0.6 }]}
            onPress={handleDelete}
            disabled={deleting}
            activeOpacity={0.8}>
            
              <Text style={styles.deleteBtnText}>Delete Product</Text>
            </TouchableOpacity>
          }
        </View>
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
  content: { padding: spacing.md, gap: 16, paddingBottom: 60 },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  productName: { fontSize: 20, fontWeight: '800', color: '#0f172a' },
  barcodeText: { fontSize: 12, color: '#64748b', marginTop: 4 },
  stockBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  stockBadgeText: { fontSize: 12, fontWeight: '700' },
  divider: { height: 1, backgroundColor: '#f1f5f9', marginVertical: 16 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statBox: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#f8fafc',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0'
  },
  statLabel: { fontSize: 11, color: '#64748b', marginBottom: 4 },
  statValue: { fontSize: 17, fontWeight: '800', color: '#0f172a' },
  descLabel: { fontSize: 13, fontWeight: '700', color: '#0f172a', marginBottom: 4 },
  descText: { fontSize: 13, color: '#64748b', lineHeight: 18 },
  actions: { gap: 10 },
  adjustBtn: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center'
  },
  adjustBtnText: { fontSize: 15, fontWeight: '700', color: '#ffffff' },
  deleteBtn: {
    borderWidth: 1.5,
    borderColor: colors.error,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    backgroundColor: '#fff'
  },
  deleteBtnText: { fontSize: 15, fontWeight: '700', color: colors.error }
});
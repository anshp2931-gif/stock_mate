import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  Alert } from
'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { productService } from '@/services/api/resourceServices';
import { useAuthStore } from '@/store/authStore';
import { colors } from '@/constants/theme';


export default function ProductsScreen() {
  const router = useRouter();
  const { hasPermission } = useAuthStore();

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchProducts = useCallback(async () => {
    try {
      const response = await productService.getAll({ search: search.trim(), limit: 50 });
      setProducts(response.data || []);
    } catch (err) {
      console.warn('Failed to load products:', err?.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts();
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchProducts]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchProducts();
  };

  const handleDelete = (id, name) => {
    Alert.alert('Delete Product', `Are you sure you want to delete "${name}"?`, [
    { text: 'Cancel', style: 'cancel' },
    {
      text: 'Delete',
      style: 'destructive',
      onPress: async () => {
        try {
          await productService.delete(id);
          setProducts((prev) => prev.filter((p) => p.id !== id));
        } catch (err) {
          Alert.alert('Error', err?.message || 'Could not delete product');
        }
      }
    }]
    );
  };

  const renderProductItem = ({ item }) => {
    const isOutOfStock = (item.currentStock ?? 0) === 0;
    const isLowStock = (item.currentStock ?? 0) > 0 && (item.currentStock ?? 0) <= (item.minimumStock ?? 5);
    const prodId = item.id || item._id?.toString();

    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => router.push(`/(app)/product/${prodId}`)}
        style={styles.card}>
        
        <View style={styles.cardLeft}>
          <View style={styles.productIconWrap}>
            <MaterialCommunityIcons name="package-variant" size={24} color={colors.primary} />
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.productName} numberOfLines={1}>
              {item.name}
            </Text>
            <Text style={styles.productSku}>
              SKU: {item.sku || 'N/A'} {item.barcode ? `• Barcode: ${item.barcode}` : ''}
            </Text>
            <View style={styles.stockRow}>
              <View
                style={[
                styles.stockBadge,
                {
                  backgroundColor: isOutOfStock ?
                  '#fee2e2' :
                  isLowStock ?
                  '#fef3c7' :
                  '#dcfce7'
                }]
                }>
                
                <Text
                  style={[
                  styles.stockBadgeText,
                  {
                    color: isOutOfStock ?
                    '#dc2626' :
                    isLowStock ?
                    '#d97706' :
                    '#16a34a'
                  }]
                  }>
                  
                  {isOutOfStock ? 'Out of stock' : isLowStock ? 'Low stock' : 'In stock'}: {item.currentStock ?? 0} {item.unit || 'pcs'}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.cardRight}>
          <Text style={styles.priceText}>
            ₹{Number(item.sellingPrice ?? 0).toLocaleString('en-IN')}
          </Text>
          {hasPermission('products.delete') &&
          <TouchableOpacity
            onPress={() => handleDelete(prodId, item.name)}
            style={styles.deleteBtn}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            
              <MaterialCommunityIcons name="trash-can-outline" size={18} color="#ef4444" />
            </TouchableOpacity>
          }
        </View>
      </TouchableOpacity>);

  };

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Products & Inventory</Text>
          <Text style={styles.headerSubtitle}>
            {products.length} {products.length === 1 ? 'item' : 'items'} in catalog
          </Text>
        </View>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => router.push('/(app)/product/new')}
          activeOpacity={0.8}>
          
          <MaterialCommunityIcons name="plus" size={20} color="#ffffff" />
          <Text style={styles.addBtnText}>Add</Text>
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <MaterialCommunityIcons name="magnify" size={20} color="#64748b" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name, SKU or barcode..."
          placeholderTextColor="#94a3b8"
          value={search}
          onChangeText={setSearch} />
        
        {search.length > 0 &&
        <TouchableOpacity onPress={() => setSearch('')} style={styles.clearSearchBtn}>
            <MaterialCommunityIcons name="close-circle" size={18} color="#94a3b8" />
          </TouchableOpacity>
        }
      </View>

      {/* Product List */}
      {loading ?
      <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading products...</Text>
        </View> :

      <FlatList
        data={products}
        keyExtractor={(item, index) => item?.id || item?._id?.toString() || `prod-${index}`}
        renderItem={renderProductItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />
        }
        ListEmptyComponent={
        <View style={styles.emptyWrap}>
              <MaterialCommunityIcons name="package-variant-closed" size={54} color="#cbd5e1" />
              <Text style={styles.emptyTitle}>No products found</Text>
              <Text style={styles.emptyDesc}>
                {search ? 'Try adjusting your search query' : 'Tap "+ Add" to add your first product'}
              </Text>
            </View>
        } />

      }
    </SafeAreaView>);

}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc'
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9'
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0f172a',
    letterSpacing: -0.3
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 4
  },
  addBtnText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 13
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 46,
    borderWidth: 1,
    borderColor: '#e2e8f0'
  },
  searchIcon: {
    marginRight: 8
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#0f172a'
  },
  clearSearchBtn: {
    padding: 4
  },
  listContent: {
    padding: 16,
    paddingTop: 8,
    gap: 10
  },
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6
  },
  cardLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start'
  },
  productIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: `${colors.primary}12`,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2
  },
  productName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0f172a'
  },
  productSku: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2
  },
  stockRow: {
    flexDirection: 'row',
    marginTop: 6
  },
  stockBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6
  },
  stockBadgeText: {
    fontSize: 11,
    fontWeight: '700'
  },
  cardRight: {
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginLeft: 10
  },
  priceText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a'
  },
  deleteBtn: {
    padding: 6,
    marginTop: 8
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12
  },
  loadingText: {
    fontSize: 13,
    color: '#64748b'
  },
  emptyWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    gap: 8
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#334155'
  },
  emptyDesc: {
    fontSize: 13,
    color: '#94a3b8',
    textAlign: 'center'
  }
});
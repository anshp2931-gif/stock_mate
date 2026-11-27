import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  RefreshControl } from
'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { saleService } from '@/services/api/resourceServices';
import { colors } from '@/constants/theme';


export default function SalesScreen() {
  const router = useRouter();

  const [sales, setSales] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchSales = useCallback(async () => {
    try {
      const response = await saleService.getAll({ search: search.trim(), limit: 50 });
      setSales(response.data || []);
    } catch (err) {
      console.warn('Failed to load sales:', err?.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [search]);

  useEffect(() => {
    fetchSales();
  }, [fetchSales]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchSales();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return { bg: '#dcfce7', text: '#16a34a' };
      case 'cancelled':
        return { bg: '#fee2e2', text: '#dc2626' };
      case 'returned':
        return { bg: '#fef3c7', text: '#d97706' };
      default:
        return { bg: '#f1f5f9', text: '#64748b' };
    }
  };

  const renderSaleItem = ({ item }) => {
    const statusStyle = getStatusColor(item.status || 'completed');
    const saleId = item.id || item._id?.toString();

    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => router.push(`/(app)/sale/${saleId}`)}
        style={styles.card}>
        
        <View style={styles.cardLeft}>
          <View style={styles.receiptIconWrap}>
            <MaterialCommunityIcons name="receipt-text-outline" size={24} color={colors.primary} />
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.saleNumber}>#{item.saleNumber || 'INV'}</Text>
            <Text style={styles.customerName}>
              {item.customerName ? `Customer: ${item.customerName}` : 'Walk-in Customer'}
            </Text>
            <Text style={styles.dateText}>
              {new Date(item.saleDate || item.createdAt || Date.now()).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </Text>
          </View>
        </View>

        <View style={styles.cardRight}>
          <Text style={styles.amountText}>₹{Number(item.totalAmount ?? 0).toLocaleString('en-IN')}</Text>
          <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
            <Text style={[styles.statusText, { color: statusStyle.text }]}>
              {(item.status || 'completed').toUpperCase()}
            </Text>
          </View>
        </View>
      </TouchableOpacity>);

  };

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Sales & Invoices</Text>
          <Text style={styles.headerSubtitle}>
            {sales.length} transactions recorded
          </Text>
        </View>
        <TouchableOpacity
          style={styles.newSaleBtn}
          onPress={() => router.push('/(app)/sale/new')}
          activeOpacity={0.8}>
          
          <MaterialCommunityIcons name="cart-plus" size={18} color="#ffffff" />
          <Text style={styles.newSaleBtnText}>New Sale</Text>
        </TouchableOpacity>
      </View>

      {/* Search Input */}
      <View style={styles.searchContainer}>
        <MaterialCommunityIcons name="magnify" size={20} color="#64748b" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by invoice # or customer..."
          placeholderTextColor="#94a3b8"
          value={search}
          onChangeText={setSearch} />
        
        {search.length > 0 &&
        <TouchableOpacity onPress={() => setSearch('')}>
            <MaterialCommunityIcons name="close-circle" size={18} color="#94a3b8" />
          </TouchableOpacity>
        }
      </View>

      {/* Sales List */}
      {loading ?
      <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading sales...</Text>
        </View> :

      <FlatList
        data={sales}
        keyExtractor={(item, index) => item?.id || item?._id?.toString() || `sale-${index}`}
        renderItem={renderSaleItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />
        }
        ListEmptyComponent={
        <View style={styles.emptyWrap}>
              <MaterialCommunityIcons name="cart-off" size={54} color="#cbd5e1" />
              <Text style={styles.emptyTitle}>No sales recorded</Text>
              <Text style={styles.emptyDesc}>
                Tap "+ New Sale" to start billing your customers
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
  newSaleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 6
  },
  newSaleBtnText: {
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
  receiptIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: `${colors.primary}12`,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2
  },
  saleNumber: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0f172a'
  },
  customerName: {
    fontSize: 12,
    color: '#475569',
    marginTop: 2
  },
  dateText: {
    fontSize: 11,
    color: '#94a3b8',
    marginTop: 4
  },
  cardRight: {
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginLeft: 10
  },
  amountText: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.primary
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginTop: 6
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700'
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
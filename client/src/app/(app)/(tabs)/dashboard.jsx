import React, { useState } from 'react';
import {
  ScrollView,
  View,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
  Dimensions } from
'react-native';
import { Text, Avatar, Divider } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { reportService, productService, saleService, stockService } from '@/services/api/resourceServices';
import { useAuthStore } from '@/store/authStore';
import { useSyncStore } from '@/store/syncStore';
import { useDrawerStore } from '@/store/drawerStore';
import { colors, spacing } from '@/constants/theme';


const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ── Metric Card Component ──────────────────────────────────────────────────









function MetricCard({ title, value, icon, color, badge, onPress }) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={[styles.metricCard, { borderTopColor: color }]}>
      
      <View style={styles.metricHeader}>
        <View style={[styles.metricIconWrap, { backgroundColor: `${color}15` }]}>
          <MaterialCommunityIcons name={icon} size={22} color={color} />
        </View>
        {badge &&
        <View style={[styles.metricBadge, { backgroundColor: `${color}15` }]}>
            <Text style={[styles.metricBadgeText, { color }]}>{badge}</Text>
          </View>
        }
      </View>
      <Text variant="headlineSmall" style={styles.metricValue}>
        {value}
      </Text>
      <Text variant="bodySmall" style={styles.metricTitle}>
        {title}
      </Text>
    </TouchableOpacity>);

}

// ── Quick Action Button Component ──────────────────────────────────────────








function QuickAction({ title, icon, color, bgColor, onPress }) {
  return (
    <TouchableOpacity activeOpacity={0.75} onPress={onPress} style={styles.actionItem}>
      <View style={[styles.actionIconWrap, { backgroundColor: bgColor }]}>
        <MaterialCommunityIcons name={icon} size={26} color={color} />
      </View>
      <Text style={styles.actionTitle} numberOfLines={1}>
        {title}
      </Text>
    </TouchableOpacity>);

}

export default function DashboardScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { isOnline, pendingCount } = useSyncStore();
  const { openDrawer } = useDrawerStore();
  const [activeTab, setActiveTab] = useState('sales');

  // Queries
  const {
    data: stockReport,
    isLoading: isReportLoading,
    refetch: refetchReport,
    isRefetching
  } = useQuery({
    queryKey: ['stock-report'],
    queryFn: () => reportService.getStockReport(),
    staleTime: 1000 * 60 * 2
  });

  const { data: lowStockProducts, refetch: refetchLowStock } = useQuery({
    queryKey: ['low-stock'],
    queryFn: () => productService.getLowStock()
  });

  const { data: recentSalesData, refetch: refetchSales } = useQuery({
    queryKey: ['dashboard-recent-sales'],
    queryFn: () => saleService.getAll({ page: 1, limit: 4 })
  });

  const { data: recentMovementsData, refetch: refetchMovements } = useQuery({
    queryKey: ['dashboard-recent-movements'],
    queryFn: () => stockService.getMovements({ page: 1, limit: 4 })
  });

  const onRefresh = async () => {
    await Promise.all([
    refetchReport(),
    refetchLowStock(),
    refetchSales(),
    refetchMovements()]
    );
  };

  const totalProducts = stockReport?.totalProducts ?? 0;
  const totalValue = stockReport?.totalValue ?? 0;
  const lowStockCount = lowStockProducts?.length ?? 0;
  const outOfStockCount = stockReport?.outOfStockItems?.length ?? 0;
  const inStockCount = Math.max(0, totalProducts - lowStockCount - outOfStockCount);
  const inStockPercentage = totalProducts > 0 ? Math.round(inStockCount / totalProducts * 100) : 100;

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      {/* ── Top Navigation Bar ────────────────────────────────────────────── */}
      <View style={styles.topBar}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={openDrawer}
          style={styles.menuButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          
          <MaterialCommunityIcons name="menu" size={26} color={colors.text} />
        </TouchableOpacity>

        <View style={styles.topBarCenter}>
          <Text variant="titleMedium" style={styles.storeName} numberOfLines={1}>
            StockMate
          </Text>
          <View style={styles.onlineBadge}>
            <View
              style={[
              styles.onlineDot,
              { backgroundColor: isOnline ? colors.success : colors.error }]
              } />
            
            <Text style={styles.onlineText}>{isOnline ? 'Online' : 'Offline'}</Text>
          </View>
        </View>

        <View style={styles.topBarActions}>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => router.push('/(app)/barcode-scanner')}
            style={styles.iconBtn}>
            
            <MaterialCommunityIcons name="barcode-scan" size={22} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => router.push('/(app)/profile')}
            style={styles.avatarBtn}>
            
            <Avatar.Text
              size={32}
              label={(user?.name?.[0] ?? 'A').toUpperCase()}
              style={{ backgroundColor: colors.primary }}
              labelStyle={{ fontSize: 13, fontWeight: '700' }} />
            
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
        <RefreshControl
          refreshing={isRefetching}
          onRefresh={onRefresh}
          colors={[colors.primary]} />

        }>
        
        {/* ── Hero Business Valuation Card ─────────────────────────────────── */}
        <View style={styles.heroCard}>
          {/* Decorative Background Elements */}
          <View style={styles.heroCircle1} />
          <View style={styles.heroCircle2} />

          <View style={styles.heroHeader}>
            <View>
              <Text style={styles.heroGreeting}>
                Welcome back, {user?.name?.split(' ')[0] ?? 'Owner'} 👋
              </Text>
              <Text style={styles.heroDate}>
                {new Date().toLocaleDateString('en-IN', {
                  weekday: 'short',
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric'
                })}
              </Text>
            </View>
            <View style={styles.heroRolePill}>
              <MaterialCommunityIcons name="shield-check" size={14} color="#ffffff" />
              <Text style={styles.heroRoleText}>{(user?.role ?? 'Admin').toUpperCase()}</Text>
            </View>
          </View>

          <View style={styles.heroValuationBlock}>
            <Text style={styles.heroValuationLabel}>TOTAL INVENTORY VALUE</Text>
            <Text style={styles.heroValuationValue}>
              ₹ {totalValue.toLocaleString('en-IN')}
            </Text>
          </View>

          <View style={styles.heroFooter}>
            <View style={styles.heroStatItem}>
              <MaterialCommunityIcons name="package-variant" size={16} color="#c7d2fe" />
              <Text style={styles.heroStatText}>
                <Text style={{ fontWeight: '700', color: '#ffffff' }}>{totalProducts}</Text> Total Items
              </Text>
            </View>
            <View style={styles.heroDivider} />
            <View style={styles.heroStatItem}>
              <MaterialCommunityIcons name="check-circle-outline" size={16} color="#86efac" />
              <Text style={styles.heroStatText}>
                <Text style={{ fontWeight: '700', color: '#ffffff' }}>{inStockPercentage}%</Text> In Stock
              </Text>
            </View>
          </View>
        </View>

        {/* ── Quick Actions Grid ──────────────────────────────────────────── */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <Text style={styles.sectionSubtitle}>Tap for instant workflows</Text>
        </View>

        <View style={styles.actionsRow}>
          <QuickAction
            title="Stock In"
            icon="plus-box"
            color="#059669"
            bgColor="#ecfdf5"
            onPress={() => router.push('/(app)/stock-adjustments')} />
          
          <QuickAction
            title="Add Product"
            icon="package-variant-plus"
            color="#2563eb"
            bgColor="#eff6ff"
            onPress={() => router.push('/(app)/product/new')} />
          
          <QuickAction
            title="New Sale"
            icon="cart-plus"
            color="#7c3aed"
            bgColor="#f5f3ff"
            onPress={() => router.push('/(app)/sale/new')} />
          
          <QuickAction
            title="Scan Code"
            icon="barcode-scan"
            color="#d97706"
            bgColor="#fffbeb"
            onPress={() => router.push('/(app)/barcode-scanner')} />
          
        </View>

        {/* ── Key Metrics 2x2 Grid ────────────────────────────────────────── */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Overview & Health</Text>
          <TouchableOpacity onPress={() => router.push('/(app)/(tabs)/reports')}>
            <Text style={styles.viewAllText}>Analytics →</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.metricsGrid}>
          <MetricCard
            title="Total Products"
            value={isReportLoading ? '...' : totalProducts}
            icon="package-variant-closed"
            color="#3b82f6"
            badge="Live"
            onPress={() => router.push('/(app)/(tabs)/products')} />
          
          <MetricCard
            title="In Stock Items"
            value={isReportLoading ? '...' : inStockCount}
            icon="check-circle"
            color="#10b981"
            badge="Ready"
            onPress={() => router.push('/(app)/(tabs)/products')} />
          
          <MetricCard
            title="Low Stock Alert"
            value={lowStockCount}
            icon="alert-circle"
            color="#f59e0b"
            badge={lowStockCount > 0 ? 'Urgent' : 'Good'}
            onPress={() => router.push('/(app)/stock-adjustments')} />
          
          <MetricCard
            title="Out of Stock"
            value={outOfStockCount}
            icon="close-circle"
            color="#ef4444"
            badge={outOfStockCount > 0 ? 'Restock' : 'None'}
            onPress={() => router.push('/(app)/purchases')} />
          
        </View>

        {/* ── Inventory Health Ratio Bar ──────────────────────────────────── */}
        <View style={styles.healthCard}>
          <View style={styles.healthHeader}>
            <Text style={styles.healthTitle}>Inventory Stock Distribution</Text>
            <Text style={styles.healthPercent}>{inStockPercentage}% Healthy</Text>
          </View>
          <View style={styles.progressBarWrap}>
            <View
              style={[
              styles.progressSegment,
              {
                flex: Math.max(inStockCount, 1),
                backgroundColor: '#10b981',
                borderTopLeftRadius: 6,
                borderBottomLeftRadius: 6
              }]
              } />
            
            {lowStockCount > 0 &&
            <View
              style={[
              styles.progressSegment,
              { flex: lowStockCount, backgroundColor: '#f59e0b' }]
              } />

            }
            {outOfStockCount > 0 &&
            <View
              style={[
              styles.progressSegment,
              {
                flex: outOfStockCount,
                backgroundColor: '#ef4444',
                borderTopRightRadius: 6,
                borderBottomRightRadius: 6
              }]
              } />

            }
          </View>
          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#10b981' }]} />
              <Text style={styles.legendText}>Available ({inStockCount})</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#f59e0b' }]} />
              <Text style={styles.legendText}>Low ({lowStockCount})</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#ef4444' }]} />
              <Text style={styles.legendText}>Out ({outOfStockCount})</Text>
            </View>
          </View>
        </View>

        {/* ── Low Stock Alert Banner (Conditional) ─────────────────────────── */}
        {lowStockCount > 0 &&
        <View style={styles.alertCard}>
            <View style={styles.alertHeader}>
              <View style={styles.alertTitleRow}>
                <MaterialCommunityIcons name="alert-decagram" size={20} color="#b45309" />
                <Text style={styles.alertTitle}>Action Required: Low Stock Items</Text>
              </View>
              <TouchableOpacity onPress={() => router.push('/(app)/purchases')}>
                <Text style={styles.alertActionLink}>Create PO</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.alertItemList}>
              {lowStockProducts?.slice(0, 3).map((item, index) =>
            <View key={item.id || item._id?.toString() || String(index)} style={styles.alertItemRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.alertItemName}>{item.name}</Text>
                    <Text style={styles.alertItemMeta}>
                      SKU: {item.sku || 'N/A'} • Min: {item.minimumStock} {item.unit}
                    </Text>
                  </View>
                  <View style={styles.alertQtyBadge}>
                    <Text style={styles.alertQtyText}>
                      {item.currentStock} {item.unit} left
                    </Text>
                  </View>
                </View>
            )}
            </View>
          </View>
        }

        {/* ── Recent Transactions Activity ─────────────────────────────────── */}
        <View style={styles.activityCard}>
          <View style={styles.activityHeader}>
            <View style={styles.tabToggleRow}>
              <TouchableOpacity
                onPress={() => setActiveTab('sales')}
                style={[
                styles.tabButton,
                activeTab === 'sales' && styles.tabButtonActive]
                }>
                
                <Text
                  style={[
                  styles.tabButtonText,
                  activeTab === 'sales' && styles.tabButtonTextActive]
                  }>
                  
                  Recent Sales
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setActiveTab('movements')}
                style={[
                styles.tabButton,
                activeTab === 'movements' && styles.tabButtonActive]
                }>
                
                <Text
                  style={[
                  styles.tabButtonText,
                  activeTab === 'movements' && styles.tabButtonTextActive]
                  }>
                  
                  Movements
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={() =>
              router.push(activeTab === 'sales' ? '/(app)/(tabs)/sales' : '/(app)/stock-adjustments')
              }>
              
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>

          <Divider style={{ backgroundColor: colors.divider, marginVertical: 8 }} />

          {activeTab === 'sales' ?
          <View>
              {recentSalesData?.data && recentSalesData.data.length > 0 ?
            recentSalesData.data.slice(0, 4).map((sale, index) =>
            <View key={sale.id || sale._id?.toString() || String(index)} style={styles.transactionRow}>
                    <View style={styles.txIconWrap}>
                      <MaterialCommunityIcons name="receipt" size={20} color="#6366f1" />
                    </View>
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text style={styles.txTitle}>
                        #{sale.saleNumber} • {sale.customerName || 'Walk-in Customer'}
                      </Text>
                      <Text style={styles.txSubtitle}>
                        {new Date(sale.saleDate).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                      </Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={styles.txAmount}>₹{sale.totalAmount.toLocaleString('en-IN')}</Text>
                      <View
                  style={[
                  styles.statusBadge,
                  {
                    backgroundColor:
                    sale.status === 'completed' ?
                    '#dcfce7' :
                    sale.status === 'cancelled' ?
                    '#fee2e2' :
                    '#fef3c7'
                  }]
                  }>
                  
                        <Text
                    style={[
                    styles.statusBadgeText,
                    {
                      color:
                      sale.status === 'completed' ?
                      '#15803d' :
                      sale.status === 'cancelled' ?
                      '#b91c1c' :
                      '#b45309'
                    }]
                    }>
                    
                          {sale.status.toUpperCase()}
                        </Text>
                      </View>
                    </View>
                  </View>
            ) :

            <View style={styles.emptyActivity}>
                  <MaterialCommunityIcons name="cart-outline" size={32} color={colors.textSecondary} />
                  <Text style={styles.emptyText}>No sales recorded yet</Text>
                </View>
            }
            </View> :

          <View>
              {recentMovementsData?.data && recentMovementsData.data.length > 0 ?
            recentMovementsData.data.slice(0, 4).map((movement, index) =>
            <View key={movement.id || movement._id?.toString() || String(index)} style={styles.transactionRow}>
                    <View
                style={[
                styles.txIconWrap,
                {
                  backgroundColor:
                  movement.type === 'purchase' || movement.type === 'return' ?
                  '#dcfce7' :
                  movement.type === 'sale' || movement.type === 'damage' ?
                  '#fee2e2' :
                  '#f3e8ff'
                }]
                }>
                
                      <MaterialCommunityIcons
                  name={
                  movement.type === 'purchase' || movement.type === 'return' ?
                  'arrow-bottom-left' :
                  movement.type === 'sale' || movement.type === 'damage' ?
                  'arrow-top-right' :
                  'swap-horizontal'
                  }
                  size={20}
                  color={
                  movement.type === 'purchase' || movement.type === 'return' ?
                  '#16a34a' :
                  movement.type === 'sale' || movement.type === 'damage' ?
                  '#dc2626' :
                  '#9333ea'
                  } />
                
                    </View>
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text style={styles.txTitle}>
                        {movement.type === 'purchase' ?
                  'Stock Purchase' :
                  movement.type === 'sale' ?
                  'Stock Sale' :
                  movement.type === 'damage' ?
                  'Stock Damaged' :
                  'Stock Adjusted'}
                      </Text>
                      <Text style={styles.txSubtitle}>
                        {movement.notes || `Stock: ${movement.previousStock} → ${movement.newStock}`}
                      </Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text
                  style={[
                  styles.txAmount,
                  {
                    color:
                    movement.type === 'purchase' || movement.type === 'return' ?
                    '#16a34a' :
                    movement.type === 'sale' || movement.type === 'damage' ?
                    '#dc2626' :
                    colors.text
                  }]
                  }>
                  
                        {movement.type === 'purchase' || movement.type === 'return' ? '+' : '-'}
                        {Math.abs(movement.quantity)}
                      </Text>
                      <Text style={styles.txSubtitle}>
                        {new Date(movement.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short'
                  })}
                      </Text>
                    </View>
                  </View>
            ) :

            <View style={styles.emptyActivity}>
                  <MaterialCommunityIcons name="swap-horizontal" size={32} color={colors.textSecondary} />
                  <Text style={styles.emptyText}>No recent movements</Text>
                </View>
            }
            </View>
          }
        </View>

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>);

}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc'
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9'
  },
  menuButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#f8fafc',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0'
  },
  topBarCenter: {
    alignItems: 'center'
  },
  storeName: {
    fontWeight: '800',
    color: '#0f172a',
    letterSpacing: -0.3
  },
  onlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 1
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3
  },
  onlineText: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '600'
  },
  topBarActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center'
  },
  avatarBtn: {
    marginLeft: 2
  },
  scrollContent: {
    padding: spacing.md,
    paddingTop: 14
  },
  // Hero Card
  heroCard: {
    backgroundColor: '#3730a3',
    borderRadius: 20,
    padding: 20,
    overflow: 'hidden',
    position: 'relative',
    elevation: 6,
    shadowColor: '#4338ca',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    marginBottom: 20
  },
  heroCircle1: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(99, 102, 241, 0.25)',
    top: -50,
    right: -40
  },
  heroCircle2: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(129, 140, 248, 0.2)',
    bottom: -30,
    left: -20
  },
  heroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start'
  },
  heroGreeting: {
    fontSize: 17,
    fontWeight: '700',
    color: '#ffffff'
  },
  heroDate: {
    fontSize: 12,
    color: '#c7d2fe',
    marginTop: 2
  },
  heroRolePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12
  },
  heroRoleText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#ffffff'
  },
  heroValuationBlock: {
    marginTop: 18,
    marginBottom: 16
  },
  heroValuationLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#a5b4fc',
    letterSpacing: 0.8
  },
  heroValuationValue: {
    fontSize: 32,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: -0.5,
    marginTop: 2
  },
  heroFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.15)',
    gap: 16
  },
  heroStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  heroDivider: {
    width: 1,
    height: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.25)'
  },
  heroStatText: {
    fontSize: 12,
    color: '#e0e7ff'
  },
  // Section Headers
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 12
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
    letterSpacing: -0.2
  },
  sectionSubtitle: {
    fontSize: 11,
    color: '#64748b'
  },
  viewAllText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary
  },
  // Quick Actions
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 22
  },
  actionItem: {
    alignItems: 'center',
    flex: 1
  },
  actionIconWrap: {
    width: 54,
    height: 54,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4
  },
  actionTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155'
  },
  // Metrics Grid
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20
  },
  metricCard: {
    width: (SCREEN_WIDTH - spacing.md * 2 - 12) / 2,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 14,
    borderTopWidth: 3,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    borderWidth: 1,
    borderColor: '#f1f5f9'
  },
  metricHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10
  },
  metricIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center'
  },
  metricBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6
  },
  metricBadgeText: {
    fontSize: 10,
    fontWeight: '700'
  },
  metricValue: {
    fontWeight: '800',
    color: '#0f172a',
    letterSpacing: -0.3,
    marginBottom: 2
  },
  metricTitle: {
    color: '#64748b',
    fontWeight: '500',
    fontSize: 12
  },
  // Health Card
  healthCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6
  },
  healthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10
  },
  healthTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1e293b'
  },
  healthPercent: {
    fontSize: 12,
    fontWeight: '700',
    color: '#10b981'
  },
  progressBarWrap: {
    height: 10,
    flexDirection: 'row',
    backgroundColor: '#e2e8f0',
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 12
  },
  progressSegment: {
    height: '100%'
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4
  },
  legendText: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '500'
  },
  // Low Stock Alert
  alertCard: {
    backgroundColor: '#fffbeb',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#fde68a'
  },
  alertHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10
  },
  alertTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  alertTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#92400e'
  },
  alertActionLink: {
    fontSize: 12,
    fontWeight: '700',
    color: '#b45309',
    textDecorationLine: 'underline'
  },
  alertItemList: {
    gap: 8
  },
  alertItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 10,
    borderRadius: 10
  },
  alertItemName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1e293b'
  },
  alertItemMeta: {
    fontSize: 11,
    color: '#64748b'
  },
  alertQtyBadge: {
    backgroundColor: '#fee2e2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6
  },
  alertQtyText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#b91c1c'
  },
  // Activity Card
  activityCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6
  },
  activityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  tabToggleRow: {
    flexDirection: 'row',
    backgroundColor: '#f1f5f9',
    borderRadius: 8,
    padding: 2
  },
  tabButton: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6
  },
  tabButtonActive: {
    backgroundColor: '#ffffff',
    elevation: 1,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 2
  },
  tabButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b'
  },
  tabButtonTextActive: {
    color: colors.primary,
    fontWeight: '700'
  },
  transactionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f8fafc'
  },
  txIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center'
  },
  txTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1e293b'
  },
  txSubtitle: {
    fontSize: 11,
    color: '#94a3b8',
    marginTop: 1
  },
  txAmount: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a'
  },
  statusBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginTop: 2
  },
  statusBadgeText: {
    fontSize: 9,
    fontWeight: '700'
  },
  emptyActivity: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
    gap: 6
  },
  emptyText: {
    fontSize: 12,
    color: '#94a3b8'
  }
});
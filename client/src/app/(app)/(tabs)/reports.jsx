import React, { useState } from 'react';
import { ScrollView, View, StyleSheet, Alert } from 'react-native';
import { Text, Card, Button, DataTable, Chip } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { reportService } from '@/services/api/resourceServices';
import { colors, spacing } from '@/constants/theme';
import { format, startOfMonth, endOfMonth, subMonths } from 'date-fns';




function getPeriodDates(period) {
  const now = new Date();
  switch (period) {
    case 'today':
      return {
        startDate: format(now, 'yyyy-MM-dd'),
        endDate: format(now, 'yyyy-MM-dd')
      };
    case 'week':{
        const start = new Date(now);
        start.setDate(now.getDate() - 7);
        return { startDate: format(start, 'yyyy-MM-dd'), endDate: format(now, 'yyyy-MM-dd') };
      }
    case 'month':
      return {
        startDate: format(startOfMonth(now), 'yyyy-MM-dd'),
        endDate: format(endOfMonth(now), 'yyyy-MM-dd')
      };
    case 'lastMonth':{
        const lm = subMonths(now, 1);
        return {
          startDate: format(startOfMonth(lm), 'yyyy-MM-dd'),
          endDate: format(endOfMonth(lm), 'yyyy-MM-dd')
        };
      }
  }
}

function MetricCard({ label, value, icon, color




}) {
  return (
    <Card style={[styles.metricCard, { borderTopColor: color, borderTopWidth: 3 }]}>
      <Card.Content style={styles.metricContent}>
        <MaterialCommunityIcons name={icon} size={24} color={color} />
        <Text variant="headlineSmall" style={[styles.metricValue, { color }]}>{value}</Text>
        <Text variant="bodySmall" style={styles.metricLabel}>{label}</Text>
      </Card.Content>
    </Card>);

}

export default function ReportsScreen() {
  const [period, setPeriod] = useState('month');
  const dates = getPeriodDates(period);

  const { data: salesReport, isLoading } = useQuery({
    queryKey: ['sales-report', period],
    queryFn: () => reportService.getSalesReport(dates)
  });

  const { data: stockReport } = useQuery({
    queryKey: ['stock-report'],
    queryFn: () => reportService.getStockReport()
  });

  const handleExportPDF = async () => {
    if (!salesReport) return;
    try {
      const html = `
        <html><body>
          <h1>StockMate Sales Report</h1>
          <p>Period: ${dates.startDate} to ${dates.endDate}</p>
          <table border="1" cellpadding="8">
            <tr><th>Metric</th><th>Value</th></tr>
            <tr><td>Total Sales</td><td>${salesReport.totalSales}</td></tr>
            <tr><td>Revenue</td><td>₹${salesReport.totalRevenue.toLocaleString('en-IN')}</td></tr>
            <tr><td>Gross Profit</td><td>₹${salesReport.grossProfit.toLocaleString('en-IN')}</td></tr>
            <tr><td>Profit Margin</td><td>${salesReport.profitMargin.toFixed(1)}%</td></tr>
          </table>
        </body></html>
      `;
      const { uri } = await Print.printToFileAsync({ html });
      await Sharing.shareAsync(uri, { mimeType: 'application/pdf' });
    } catch {
      Alert.alert('Export Failed', 'Could not export report. Please try again.');
    }
  };

  const periods = [
  { key: 'today', label: 'Today' },
  { key: 'week', label: '7 Days' },
  { key: 'month', label: 'This Month' },
  { key: 'lastMonth', label: 'Last Month' }];


  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text variant="headlineSmall" style={styles.title}>Reports</Text>
          <Button
            mode="outlined"
            compact
            icon="export"
            onPress={handleExportPDF}
            disabled={isLoading || !salesReport}>
            
            Export PDF
          </Button>
        </View>

        {/* Period selector */}
        <View style={styles.periodRow}>
          {periods.map(({ key, label }) =>
          <Chip
            key={key}
            selected={period === key}
            onPress={() => setPeriod(key)}
            style={styles.periodChip}>
            
              {label}
            </Chip>
          )}
        </View>

        {/* Sales metrics */}
        <Text variant="titleMedium" style={styles.sectionTitle}>Sales Overview</Text>
        <View style={styles.metricsGrid}>
          <MetricCard
            label="Total Sales"
            value={String(salesReport?.totalSales ?? (isLoading ? '...' : 0))}
            icon="receipt"
            color={colors.primary} />
          
          <MetricCard
            label="Revenue"
            value={salesReport ? `₹${salesReport.totalRevenue.toLocaleString('en-IN')}` : isLoading ? '...' : '₹0'}
            icon="currency-inr"
            color={colors.secondary} />
          
          <MetricCard
            label="Gross Profit"
            value={salesReport ? `₹${salesReport.grossProfit.toLocaleString('en-IN')}` : isLoading ? '...' : '₹0'}
            icon="trending-up"
            color={colors.success} />
          
          <MetricCard
            label="Margin"
            value={salesReport ? `${salesReport.profitMargin.toFixed(1)}%` : isLoading ? '...' : '0%'}
            icon="percent"
            color={colors.accent} />
          
        </View>

        {/* Stock overview */}
        <Text variant="titleMedium" style={styles.sectionTitle}>Stock Overview</Text>
        <Card style={styles.card}>
          <Card.Content>
            <DataTable>
              <DataTable.Header>
                <DataTable.Title>Metric</DataTable.Title>
                <DataTable.Title numeric>Count/Value</DataTable.Title>
              </DataTable.Header>
              <DataTable.Row>
                <DataTable.Cell>Total Products</DataTable.Cell>
                <DataTable.Cell numeric>{stockReport?.totalProducts ?? 0}</DataTable.Cell>
              </DataTable.Row>
              <DataTable.Row>
                <DataTable.Cell>Inventory Value</DataTable.Cell>
                <DataTable.Cell numeric>
                  ₹{(stockReport?.totalValue ?? 0).toLocaleString('en-IN')}
                </DataTable.Cell>
              </DataTable.Row>
              <DataTable.Row>
                <DataTable.Cell>Low Stock Items</DataTable.Cell>
                <DataTable.Cell numeric>{stockReport?.lowStockItems?.length ?? 0}</DataTable.Cell>
              </DataTable.Row>
              <DataTable.Row>
                <DataTable.Cell>Out of Stock</DataTable.Cell>
                <DataTable.Cell numeric>{stockReport?.outOfStockItems?.length ?? 0}</DataTable.Cell>
              </DataTable.Row>
            </DataTable>
          </Card.Content>
        </Card>

        {/* Top products */}
        {salesReport?.topProducts && salesReport.topProducts.length > 0 &&
        <>
            <Text variant="titleMedium" style={styles.sectionTitle}>Top Products</Text>
            <Card style={styles.card}>
              <Card.Content>
                <DataTable>
                  <DataTable.Header>
                    <DataTable.Title>Product</DataTable.Title>
                    <DataTable.Title numeric>Qty</DataTable.Title>
                    <DataTable.Title numeric>Revenue</DataTable.Title>
                  </DataTable.Header>
                  {salesReport.topProducts.map(({ product, quantity, revenue }, index) =>
                <DataTable.Row key={product?.id || product?._id?.toString() || `top-${index}`}>
                      <DataTable.Cell>{product.name}</DataTable.Cell>
                      <DataTable.Cell numeric>{quantity}</DataTable.Cell>
                      <DataTable.Cell numeric>₹{revenue.toLocaleString('en-IN')}</DataTable.Cell>
                    </DataTable.Row>
                )}
                </DataTable>
              </Card.Content>
            </Card>
          </>
        }
      </ScrollView>
    </SafeAreaView>);

}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.md },
  title: { fontWeight: '700', color: colors.text },
  periodRow: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: spacing.md, gap: 8, marginBottom: spacing.sm },
  periodChip: {},
  sectionTitle: { paddingHorizontal: spacing.md, marginTop: spacing.md, marginBottom: spacing.sm, fontWeight: '600' },
  metricsGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: spacing.md, gap: spacing.sm },
  metricCard: { flex: 1, minWidth: '45%', borderRadius: 12, elevation: 1 },
  metricContent: { alignItems: 'center', paddingVertical: 8 },
  metricValue: { fontWeight: '700', marginVertical: 4 },
  metricLabel: { color: colors.textSecondary, textAlign: 'center' },
  card: { marginHorizontal: spacing.md, borderRadius: 12, elevation: 1, marginBottom: spacing.md }
});
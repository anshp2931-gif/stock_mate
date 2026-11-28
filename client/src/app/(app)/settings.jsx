import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Switch, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { config } from '@/config';
import { colors, spacing } from '@/constants/theme';

function SettingRow({
  label,
  description,
  value,
  onToggle





}) {
  return (
    <View style={styles.settingRow}>
      <View style={{ flex: 1 }}>
        <Text style={styles.settingLabel}>{label}</Text>
        <Text style={styles.settingDesc}>{description}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: '#e2e8f0', true: `${colors.primary}60` }}
        thumbColor={value ? colors.primary : '#94a3b8'} />
      
    </View>);

}

function InfoRow({ label, value }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue} numberOfLines={1}>
        {value}
      </Text>
    </View>);

}

export default function SettingsScreen() {
  const router = useRouter();
  const [offlineSync, setOfflineSync] = useState(true);
  const [pushNotifs, setPushNotifs] = useState(true);
  const [realtime, setRealtime] = useState(true);

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={styles.title}>Settings</Text>
          <Text style={styles.subtitle}>System preferences & config</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Preferences */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Preferences & Sync</Text>
          <SettingRow
            label="Offline Synchronization"
            description="Store operations in SQLite when offline"
            value={offlineSync}
            onToggle={setOfflineSync} />
          
          <View style={styles.divider} />
          <SettingRow
            label="Push Notifications"
            description="Alert for low-stock and incoming orders"
            value={pushNotifs}
            onToggle={setPushNotifs} />
          
          <View style={styles.divider} />
          <SettingRow
            label="Real-Time Updates"
            description="WebSocket live updates for inventory"
            value={realtime}
            onToggle={setRealtime} />
          
        </View>

        {/* App Info */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>App Information</Text>
          <InfoRow label="Application" value="StockMate" />
          <View style={styles.divider} />
          <InfoRow label="Version" value={config.appVersion} />
          <View style={styles.divider} />
          <InfoRow label="Environment" value={config.appEnv.toUpperCase()} />
          <View style={styles.divider} />
          <InfoRow label="API URL" value={config.apiUrl} />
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
  content: { padding: spacing.md, gap: 16, paddingBottom: 40 },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    elevation: 1
  },
  cardTitle: { fontSize: 14, fontWeight: '700', color: '#0f172a', marginBottom: 12 },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 12
  },
  settingLabel: { fontSize: 14, fontWeight: '600', color: '#0f172a' },
  settingDesc: { fontSize: 12, color: '#64748b', marginTop: 2 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10 },
  infoLabel: { fontSize: 13, color: '#64748b' },
  infoValue: { fontSize: 13, fontWeight: '600', color: '#0f172a', maxWidth: '55%', textAlign: 'right' },
  divider: { height: 1, backgroundColor: '#f1f5f9' }
});
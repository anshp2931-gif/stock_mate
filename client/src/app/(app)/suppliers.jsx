import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Alert,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Modal,
  TextInput,
  ScrollView } from
'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { supplierService } from '@/services/api/resourceServices';
import { useAuthStore } from '@/store/authStore';
import { colors, spacing } from '@/constants/theme';


function SupplierCard({
  supplier,
  onDelete,
  canDelete




}) {
  return (
    <View style={styles.card}>
      <View style={styles.cardInfo}>
        <Text style={styles.cardName}>{supplier.name}</Text>
        {supplier.contactPerson ?
        <Text style={styles.cardContact}>{supplier.contactPerson}</Text> :
        null}
        {supplier.email ? <Text style={styles.cardEmail}>{supplier.email}</Text> : null}
        {supplier.phone ? <Text style={styles.cardPhone}>{supplier.phone}</Text> : null}
        <View style={styles.tagsRow}>
          <View
            style={[
            styles.statusBadge,
            { backgroundColor: supplier.isActive ? '#dcfce7' : '#fee2e2' }]
            }>
            
            <Text
              style={[
              styles.statusText,
              { color: supplier.isActive ? colors.success : colors.error }]
              }>
              
              {supplier.isActive ? 'Active' : 'Inactive'}
            </Text>
          </View>
          {supplier.city ?
          <View style={styles.cityBadge}>
              <Text style={styles.cityText}>{supplier.city}</Text>
            </View> :
          null}
        </View>
      </View>
      {canDelete &&
      <TouchableOpacity
        style={styles.deleteBtn}
        onPress={() =>
        Alert.alert('Delete Supplier', `Delete "${supplier.name}"?`, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: onDelete }]
        )
        }>
        
          <Text style={styles.deleteBtnText}>✕</Text>
        </TouchableOpacity>
      }
    </View>);

}

export default function SuppliersScreen() {
  const router = useRouter();
  const { hasPermission } = useAuthStore();
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [creating, setCreating] = useState(false);

  const loadSuppliers = useCallback(async () => {
    try {
      const res = await supplierService.getAll({ limit: 50 });
      setSuppliers(res.data ?? []);
    } catch {
      Alert.alert('Error', 'Failed to load suppliers');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadSuppliers();
  }, [loadSuppliers]);

  const handleDelete = async (id) => {
    try {
      await supplierService.delete(id);
      setSuppliers((prev) => prev.filter((s) => (s.id || s._id?.toString()) !== id));
    } catch {
      Alert.alert('Error', 'Failed to delete supplier');
    }
  };

  const handleCreateSupplier = async () => {
    if (!name.trim()) {
      Alert.alert('Validation', 'Supplier name is required');
      return;
    }
    if (!contactPerson.trim()) {
      Alert.alert('Validation', 'Contact person is required');
      return;
    }
    if (!phone.trim()) {
      Alert.alert('Validation', 'Phone number is required');
      return;
    }
    setCreating(true);
    try {
      await supplierService.create({
        name: name.trim(),
        contactPerson: contactPerson.trim(),
        phone: phone.trim(),
        email: email.trim() || `${name.toLowerCase().replace(/\s+/g, '')}@supplier.com`,
        address: city.trim() || 'Local Market',
        city: city.trim() || 'City',
        country: 'India',
        isActive: true
      });
      setName('');
      setContactPerson('');
      setPhone('');
      setEmail('');
      setCity('');
      setShowAddModal(false);
      void loadSuppliers();
    } catch (err) {
      Alert.alert('Error', err?.message || 'Failed to create supplier');
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView edges={['top']} style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backArrow}>‹</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Suppliers</Text>
        </View>
        <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} />
      </SafeAreaView>);

  }

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={styles.title}>Suppliers</Text>
          <Text style={styles.subtitle}>Vendor network & contacts</Text>
        </View>
      </View>

      <FlatList
        data={suppliers}
        keyExtractor={(item, index) => item?.id || item?._id?.toString() || `sup-${index}`}
        renderItem={({ item }) =>
        <SupplierCard
          supplier={item}
          onDelete={() => handleDelete(item.id || item._id?.toString())}
          canDelete={hasPermission('suppliers.delete')} />

        }
        contentContainerStyle={styles.list}
        refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            void loadSuppliers();
          }}
          colors={[colors.primary]} />

        }
        ListEmptyComponent={<Text style={styles.empty}>No suppliers found</Text>} />
      

      {hasPermission('suppliers.create') &&
      <TouchableOpacity
        style={styles.fab}
        onPress={() => setShowAddModal(true)}>
        
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>
      }

      {/* Add Supplier Modal */}
      <Modal visible={showAddModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}>
            <View style={styles.modalBox}>
              <Text style={styles.modalTitle}>New Supplier</Text>

              <Text style={styles.modalLabel}>Company / Supplier Name *</Text>
              <TextInput
                style={styles.modalInput}
                value={name}
                onChangeText={setName}
                placeholder="e.g. Apex Traders"
                placeholderTextColor="#94a3b8" />
              

              <Text style={[styles.modalLabel, { marginTop: 10 }]}>Contact Person *</Text>
              <TextInput
                style={styles.modalInput}
                value={contactPerson}
                onChangeText={setContactPerson}
                placeholder="e.g. Rahul Verma"
                placeholderTextColor="#94a3b8" />
              

              <Text style={[styles.modalLabel, { marginTop: 10 }]}>Phone Number *</Text>
              <TextInput
                style={styles.modalInput}
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
                placeholder="e.g. 9876543210"
                placeholderTextColor="#94a3b8" />
              

              <Text style={[styles.modalLabel, { marginTop: 10 }]}>Email (Optional)</Text>
              <TextInput
                style={styles.modalInput}
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
                placeholder="e.g. info@apex.com"
                placeholderTextColor="#94a3b8" />
              

              <Text style={[styles.modalLabel, { marginTop: 10 }]}>City (Optional)</Text>
              <TextInput
                style={styles.modalInput}
                value={city}
                onChangeText={setCity}
                placeholder="e.g. Delhi"
                placeholderTextColor="#94a3b8" />
              

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.modalCancelBtn}
                  onPress={() => setShowAddModal(false)}>
                  
                  <Text style={styles.modalCancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalSaveBtn, creating && { opacity: 0.7 }]}
                  onPress={handleCreateSupplier}
                  disabled={creating}>
                  
                  {creating ?
                  <ActivityIndicator color="#ffffff" size="small" /> :

                  <Text style={styles.modalSaveText}>Create</Text>
                  }
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>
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
  list: { padding: spacing.md, gap: 10, paddingBottom: 100 },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2
  },
  cardInfo: { flex: 1 },
  cardName: { fontSize: 15, fontWeight: '700', color: '#0f172a', marginBottom: 2 },
  cardContact: { fontSize: 13, color: '#64748b' },
  cardEmail: { fontSize: 12, color: colors.primary, marginTop: 2 },
  cardPhone: { fontSize: 12, color: '#64748b' },
  tagsRow: { flexDirection: 'row', gap: 6, marginTop: 8 },
  statusBadge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  statusText: { fontSize: 11, fontWeight: '600' },
  cityBadge: { backgroundColor: '#f1f5f9', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  cityText: { fontSize: 11, color: '#64748b' },
  deleteBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#fee2e2',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10
  },
  deleteBtnText: { fontSize: 14, color: colors.error, fontWeight: '700' },
  empty: { textAlign: 'center', marginTop: 60, color: '#94a3b8', fontSize: 15 },
  fab: {
    position: 'absolute',
    right: spacing.md,
    bottom: spacing.md,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8
  },
  fabText: { fontSize: 28, color: '#fff', lineHeight: 32, marginTop: -2 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20
  },
  modalBox: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    elevation: 5
  },
  modalTitle: { fontSize: 18, fontWeight: '800', color: '#0f172a', marginBottom: 14 },
  modalLabel: { fontSize: 13, fontWeight: '700', color: '#334155', marginBottom: 6 },
  modalInput: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0f172a'
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 20
  },
  modalCancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#f1f5f9'
  },
  modalCancelText: { fontSize: 14, fontWeight: '600', color: '#475569' },
  modalSaveBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: colors.primary
  },
  modalSaveText: { fontSize: 14, fontWeight: '700', color: '#ffffff' }
});
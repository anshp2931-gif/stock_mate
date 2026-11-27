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
  TextInput } from
'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { categoryService } from '@/services/api/resourceServices';
import { useAuthStore } from '@/store/authStore';
import { colors, spacing } from '@/constants/theme';


function CategoryItem({
  category,
  onDelete,
  canDelete




}) {
  return (
    <View style={styles.card}>
      <View style={[styles.colorDot, { backgroundColor: category.color || colors.primary }]} />
      <View style={styles.cardInfo}>
        <Text style={styles.cardName}>{category.name}</Text>
        {category.description ?
        <Text style={styles.cardDesc} numberOfLines={1}>
            {category.description}
          </Text> :
        null}
        {category.productCount !== undefined &&
        <View style={styles.badge}>
            <Text style={styles.badgeText}>{category.productCount} products</Text>
          </View>
        }
      </View>
      {canDelete &&
      <TouchableOpacity
        style={styles.deleteBtn}
        onPress={() =>
        Alert.alert('Delete Category', `Delete "${category.name}"?`, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: onDelete }]
        )
        }>
        
          <Text style={styles.deleteBtnText}>✕</Text>
        </TouchableOpacity>
      }
    </View>);

}

export default function CategoriesScreen() {
  const router = useRouter();
  const { hasPermission } = useAuthStore();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [creating, setCreating] = useState(false);

  const loadCategories = useCallback(async () => {
    try {
      const res = await categoryService.getAll({ limit: 100 });
      setCategories(res.data ?? []);
    } catch {
      Alert.alert('Error', 'Failed to load categories');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  const handleDelete = async (id) => {
    try {
      await categoryService.delete(id);
      setCategories((prev) => prev.filter((c) => (c.id || c._id?.toString()) !== id));
    } catch {
      Alert.alert('Error', 'Failed to delete category');
    }
  };

  const handleCreateCategory = async () => {
    if (!newCatName.trim()) {
      Alert.alert('Validation', 'Category name is required');
      return;
    }
    setCreating(true);
    try {
      await categoryService.create({
        name: newCatName.trim(),
        description: newCatDesc.trim() || undefined,
        color: '#6366f1',
        icon: 'tag'
      });
      setNewCatName('');
      setNewCatDesc('');
      setShowAddModal(false);
      void loadCategories();
    } catch (err) {
      Alert.alert('Error', err?.message || 'Failed to create category');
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
          <Text style={styles.title}>Categories</Text>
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
          <Text style={styles.title}>Categories</Text>
          <Text style={styles.subtitle}>Organize your catalog</Text>
        </View>
      </View>

      <FlatList
        data={categories}
        keyExtractor={(item, index) => item?.id || item?._id?.toString() || `cat-${index}`}
        renderItem={({ item }) =>
        <CategoryItem
          category={item}
          onDelete={() => handleDelete(item.id || item._id?.toString())}
          canDelete={hasPermission('categories.delete')} />

        }
        contentContainerStyle={styles.list}
        refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            void loadCategories();
          }}
          colors={[colors.primary]} />

        }
        ListEmptyComponent={<Text style={styles.empty}>No categories yet</Text>} />
      

      {hasPermission('categories.create') &&
      <TouchableOpacity style={styles.fab} onPress={() => setShowAddModal(true)}>
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>
      }

      {/* Add Category Modal */}
      <Modal visible={showAddModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>New Category</Text>
            <Text style={styles.modalLabel}>Category Name *</Text>
            <TextInput
              style={styles.modalInput}
              value={newCatName}
              onChangeText={setNewCatName}
              placeholder="e.g. Beverages"
              placeholderTextColor="#94a3b8" />
            
            <Text style={[styles.modalLabel, { marginTop: 12 }]}>Description</Text>
            <TextInput
              style={[styles.modalInput, { height: 60 }]}
              multiline
              value={newCatDesc}
              onChangeText={setNewCatDesc}
              placeholder="Short description..."
              placeholderTextColor="#94a3b8" />
            
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setShowAddModal(false)}>
                
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalSaveBtn, creating && { opacity: 0.7 }]}
                onPress={handleCreateCategory}
                disabled={creating}>
                
                {creating ?
                <ActivityIndicator color="#ffffff" size="small" /> :

                <Text style={styles.modalSaveText}>Create</Text>
                }
              </TouchableOpacity>
            </View>
          </View>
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
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    gap: 12
  },
  colorDot: { width: 14, height: 14, borderRadius: 7, flexShrink: 0 },
  cardInfo: { flex: 1 },
  cardName: { fontSize: 15, fontWeight: '600', color: '#0f172a' },
  cardDesc: { fontSize: 12, color: '#64748b', marginTop: 2 },
  badge: {
    alignSelf: 'flex-start',
    marginTop: 6,
    backgroundColor: '#f1f5f9',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2
  },
  badgeText: { fontSize: 11, color: '#64748b' },
  deleteBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#fee2e2',
    alignItems: 'center',
    justifyContent: 'center'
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
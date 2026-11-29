import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator } from
'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { productService, categoryService } from '@/services/api/resourceServices';
import { colors, spacing } from '@/constants/theme';


export default function NewProductScreen() {
  const router = useRouter();
  const { barcode: initBarcode } = useLocalSearchParams();

  const [categories, setCategories] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [barcode, setBarcode] = useState(initBarcode || '');
  const [costPrice, setCostPrice] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [currentStock, setCurrentStock] = useState('0');
  const [minimumStock, setMinimumStock] = useState('5');
  const [unit, setUnit] = useState('pcs');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await categoryService.getAll({ limit: 50 });
        const list = res.data || [];
        setCategories(list);
        if (list.length > 0) {
          setSelectedCategoryId(list[0].id || list[0]._id?.toString());
        }
      } catch {

        // Fallback
      }}
    void loadCategories();
  }, []);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Required', 'Product name is required');
      return;
    }
    if (!sku.trim()) {
      Alert.alert('Required', 'SKU is required');
      return;
    }
    let catId = selectedCategoryId;
    if (!catId) {
      if (categories.length === 0) {
        try {
          const autoCat = await categoryService.create({ name: 'General', description: 'General merchandise' });
          const created = autoCat.data || autoCat;
          catId = created.id || created._id?.toString();
          setSelectedCategoryId(catId);
        } catch {
          Alert.alert('Required', 'Please create a category first via Menu (☰) -> Categories');
          return;
        }
      } else {
        Alert.alert('Required', 'Please select a category');
        return;
      }
    }
    const cost = parseFloat(costPrice) || 0;
    const sell = parseFloat(sellingPrice) || 0;
    if (sell < 0) {
      Alert.alert('Validation Error', 'Selling price cannot be negative');
      return;
    }

    setSaving(true);
    try {
      await productService.create({
        name: name.trim(),
        sku: sku.trim(),
        barcode: barcode.trim() || undefined,
        categoryId: catId,
        unit: unit.trim() || 'pcs',
        costPrice: cost,
        sellingPrice: sell,
        currentStock: parseInt(currentStock, 10) || 0,
        minimumStock: parseInt(minimumStock, 10) || 5,
        reorderPoint: 10,
        reorderQuantity: 50,
        taxRate: 18,
        description: description.trim() || undefined,
        isActive: true
      });

      Alert.alert('Success', 'Product created successfully', [
      { text: 'OK', onPress: () => router.back() }]
      );
    } catch (err) {
      Alert.alert('Error', err?.message || 'Failed to create product');
    } finally {
      setSaving(false);
    }
  };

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
          <Text style={styles.title}>New Product</Text>
          <Text style={styles.subtitle}>Add item to catalog</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
        <View style={{ marginBottom: 14 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <Text style={styles.label}>Category *</Text>
            <TouchableOpacity onPress={() => router.push('/(app)/categories')}>
              <Text style={{ fontSize: 13, color: colors.primary, fontWeight: '700' }}>+ New Category</Text>
            </TouchableOpacity>
          </View>
          {categories.length > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexDirection: 'row', marginTop: 4 }}>
              {categories.map((c) => {
                const cId = c.id || c._id?.toString();
                const isSelected = selectedCategoryId === cId;
                return (
                  <TouchableOpacity
                    key={cId}
                    style={[
                      styles.catChip,
                      isSelected && { backgroundColor: colors.primary, borderColor: colors.primary },
                    ]}
                    onPress={() => setSelectedCategoryId(cId)}
                  >
                    <Text
                      style={[
                        styles.catChipText,
                        isSelected && { color: '#ffffff', fontWeight: '700' },
                      ]}
                    >
                      {c.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          ) : (
            <TouchableOpacity
              style={[
                styles.catChip,
                {
                  backgroundColor: '#eff6ff',
                  borderColor: '#3b82f6',
                  borderWidth: 1,
                  paddingVertical: 10,
                  paddingHorizontal: 14,
                  borderRadius: 10,
                  alignSelf: 'flex-start',
                  marginTop: 4,
                },
              ]}
              onPress={async () => {
                try {
                  const newCat = await categoryService.create({ name: 'General', description: 'General merchandise' });
                  const created = newCat.data || newCat;
                  setCategories([created]);
                  setSelectedCategoryId(created.id || created._id?.toString());
                  Alert.alert('Category Added', 'Default "General" category created!');
                } catch {
                  router.push('/(app)/categories');
                }
              }}
            >
              <Text style={{ color: '#2563eb', fontWeight: '700', fontSize: 13 }}>
                + Tap to auto-create "General" Category
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Product Name *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Wireless Mouse"
            placeholderTextColor="#94a3b8"
            value={name}
            onChangeText={setName} />
          

          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>SKU *</Text>
              <TextInput
                style={styles.input}
                placeholder="WM-001"
                placeholderTextColor="#94a3b8"
                value={sku}
                onChangeText={setSku}
                autoCapitalize="characters" />
              
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Barcode</Text>
              <TextInput
                style={styles.input}
                placeholder="Optional"
                placeholderTextColor="#94a3b8"
                value={barcode}
                onChangeText={setBarcode} />
              
            </View>
          </View>

          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Cost Price (₹)</Text>
              <TextInput
                style={styles.input}
                placeholder="0"
                placeholderTextColor="#94a3b8"
                value={costPrice}
                onChangeText={setCostPrice}
                keyboardType="numeric" />
              
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Selling Price (₹) *</Text>
              <TextInput
                style={styles.input}
                placeholder="0"
                placeholderTextColor="#94a3b8"
                value={sellingPrice}
                onChangeText={setSellingPrice}
                keyboardType="numeric" />
              
            </View>
          </View>

          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Initial Stock</Text>
              <TextInput
                style={styles.input}
                placeholder="0"
                placeholderTextColor="#94a3b8"
                value={currentStock}
                onChangeText={setCurrentStock}
                keyboardType="numeric" />
              
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Min Alert Stock</Text>
              <TextInput
                style={styles.input}
                placeholder="5"
                placeholderTextColor="#94a3b8"
                value={minimumStock}
                onChangeText={setMinimumStock}
                keyboardType="numeric" />
              
            </View>
          </View>

          <Text style={styles.label}>Unit</Text>
          <TextInput
            style={styles.input}
            placeholder="pcs, box, kg..."
            placeholderTextColor="#94a3b8"
            value={unit}
            onChangeText={setUnit} />
          

          <Text style={styles.label}>Description (Optional)</Text>
          <TextInput
            style={[styles.input, styles.multiline]}
            placeholder="Notes or details..."
            placeholderTextColor="#94a3b8"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3} />
          

          <TouchableOpacity
            style={[styles.submitBtn, saving && { opacity: 0.7 }]}
            onPress={handleSave}
            disabled={saving}
            activeOpacity={0.8}>
            
            {saving ?
            <ActivityIndicator color="#ffffff" /> :

            <Text style={styles.submitBtnText}>Save Product</Text>
            }
          </TouchableOpacity>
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
  form: { padding: spacing.md, paddingBottom: 60 },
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
  label: { fontSize: 13, fontWeight: '600', color: '#475569', marginBottom: 6, marginTop: 12 },
  input: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: '#0f172a',
    backgroundColor: '#f8fafc'
  },
  multiline: { height: 75, textAlignVertical: 'top' },
  row: { flexDirection: 'row', gap: 12 },
  submitBtn: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20
  },
  submitBtnText: { fontSize: 15, fontWeight: '700', color: '#ffffff' },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginRight: 8
  },
  catChipText: { fontSize: 13, color: '#475569', fontWeight: '600' }
});
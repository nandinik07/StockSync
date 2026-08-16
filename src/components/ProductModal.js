import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const CATEGORIES = ['Electronics', 'Groceries', 'Apparel', 'Office', 'Hardware', 'General'];

export default function ProductModal({ visible, initialData, onClose, onSave, onScanTrigger }) {
  const [name, setName] = useState('');
  const [barcode, setBarcode] = useState('');
  const [category, setCategory] = useState('General');
  const [quantity, setQuantity] = useState('1');
  const [minQuantity, setMinQuantity] = useState('5');
  const [costPrice, setCostPrice] = useState('0.00');
  const [sellingPrice, setSellingPrice] = useState('0.00');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initialData) {
      setName(initialData.name || '');
      setBarcode(initialData.barcode || '');
      setCategory(initialData.category || 'General');
      setQuantity(initialData.quantity ? String(initialData.quantity) : '0');
      setMinQuantity(initialData.min_quantity ? String(initialData.min_quantity) : '5');
      setCostPrice(initialData.cost_price ? String(initialData.cost_price) : '0.00');
      setSellingPrice(initialData.selling_price ? String(initialData.selling_price) : '0.00');
      setLocation(initialData.location || '');
      setNotes(initialData.notes || '');
    } else {
      resetForm();
    }
  }, [initialData, visible]);

  const resetForm = () => {
    setName('');
    setBarcode('');
    setCategory('General');
    setQuantity('1');
    setMinQuantity('5');
    setCostPrice('0.00');
    setSellingPrice('0.00');
    setLocation('');
    setNotes('');
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Missing Field', 'Please enter a product name.');
      return;
    }
    if (!barcode.trim()) {
      Alert.alert('Missing Field', 'Please enter or scan a barcode/SKU.');
      return;
    }

    setSaving(true);
    try {
      await onSave({
        id: initialData?.id,
        name: name.trim(),
        barcode: barcode.trim(),
        category,
        quantity: Number(quantity) || 0,
        min_quantity: Number(minQuantity) || 5,
        cost_price: Number(costPrice) || 0,
        selling_price: Number(sellingPrice) || 0,
        location: location.trim(),
        notes: notes.trim(),
      });
      resetForm();
      onClose();
    } catch (err) {
      Alert.alert('Save Error', err.message || 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  const costNum = Number(costPrice) || 0;
  const sellNum = Number(sellingPrice) || 0;
  const marginDollar = sellNum - costNum;
  const marginPct = sellNum > 0 ? ((marginDollar / sellNum) * 100).toFixed(1) : '0';

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.modalOverlay}
      >
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>
              {initialData?.id ? 'Edit Product' : 'Add New Product'}
            </Text>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Ionicons name="close" size={24} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.formContainer}>
            {/* Category Pills */}
            <Text style={styles.inputLabel}>CATEGORY</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesRow}>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.catPill,
                    category === cat && styles.catPillActive,
                  ]}
                  onPress={() => setCategory(cat)}
                >
                  <Text style={[styles.catPillText, category === cat && styles.catPillTextActive]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Product Name */}
            <Text style={styles.inputLabel}>PRODUCT NAME *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Wireless Headphones"
              placeholderTextColor="#64748B"
              value={name}
              onChangeText={setName}
            />

            {/* Barcode with Scan Trigger */}
            <Text style={styles.inputLabel}>BARCODE / SKU *</Text>
            <View style={styles.barcodeInputRow}>
              <TextInput
                style={[styles.input, { flex: 1, marginBottom: 0 }]}
                placeholder="Scan or enter barcode"
                placeholderTextColor="#64748B"
                value={barcode}
                onChangeText={setBarcode}
              />
              {onScanTrigger && (
                <TouchableOpacity style={styles.scanBtn} onPress={onScanTrigger}>
                  <Ionicons name="barcode-outline" size={22} color="#6366F1" />
                </TouchableOpacity>
              )}
            </View>

            {/* Stock Quantities Row */}
            <View style={styles.rowInputs}>
              <View style={styles.halfInputContainer}>
                <Text style={styles.inputLabel}>CURRENT QUANTITY</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="number-pad"
                  value={quantity}
                  onChangeText={setQuantity}
                />
              </View>

              <View style={styles.halfInputContainer}>
                <Text style={styles.inputLabel}>LOW STOCK ALERT THRESHOLD</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="number-pad"
                  value={minQuantity}
                  onChangeText={setMinQuantity}
                />
              </View>
            </View>

            {/* Pricing Row */}
            <View style={styles.rowInputs}>
              <View style={styles.halfInputContainer}>
                <Text style={styles.inputLabel}>COST PRICE ($)</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="decimal-pad"
                  value={costPrice}
                  onChangeText={setCostPrice}
                />
              </View>

              <View style={styles.halfInputContainer}>
                <Text style={styles.inputLabel}>SELLING PRICE ($)</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="decimal-pad"
                  value={sellingPrice}
                  onChangeText={setSellingPrice}
                />
              </View>
            </View>

            {/* Profit Margin Preview */}
            {sellNum > 0 && (
              <View style={styles.marginCard}>
                <Ionicons name="trending-up" size={18} color="#10B981" />
                <Text style={styles.marginText}>
                  Est. Profit: <Text style={{ color: '#10B981', fontWeight: '800' }}>${marginDollar.toFixed(2)}</Text> ({marginPct}% margin)
                </Text>
              </View>
            )}

            {/* Location & Notes */}
            <Text style={styles.inputLabel}>STORAGE LOCATION / AISLE</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Shelf A-2"
              placeholderTextColor="#64748B"
              value={location}
              onChangeText={setLocation}
            />

            <Text style={styles.inputLabel}>NOTES / SUPPLIER INFO</Text>
            <TextInput
              style={[styles.input, { height: 70, textAlignVertical: 'top' }]}
              placeholder="e.g. Supplier contact, batch details..."
              placeholderTextColor="#64748B"
              multiline
              value={notes}
              onChangeText={setNotes}
            />
          </ScrollView>

          <TouchableOpacity
            style={styles.saveBtn}
            onPress={handleSave}
            disabled={saving}
            activeOpacity={0.85}
          >
            {saving ? (
              <ActivityIndicator color="white" />
            ) : (
              <>
                <Ionicons name="checkmark-circle-outline" size={22} color="white" />
                <Text style={styles.saveBtnText}>
                  {initialData?.id ? 'Update Product' : 'Save Product'}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#0F172A',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 22,
    maxHeight: '90%',
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  closeBtn: {
    padding: 6,
  },
  formContainer: {
    paddingBottom: 20,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#94A3B8',
    marginBottom: 6,
    letterSpacing: 0.8,
  },
  input: {
    backgroundColor: '#1E293B',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#F8FAFC',
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#334155',
    marginBottom: 14,
  },
  barcodeInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  scanBtn: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#6366F120',
    borderWidth: 1,
    borderColor: '#6366F150',
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoriesRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  catPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: '#1E293B',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  catPillActive: {
    backgroundColor: '#6366F1',
    borderColor: '#6366F1',
  },
  catPillText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '700',
  },
  catPillTextActive: {
    color: '#FFFFFF',
  },
  rowInputs: {
    flexDirection: 'row',
    gap: 12,
  },
  halfInputContainer: {
    flex: 1,
  },
  marginCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#10B98115',
    borderColor: '#10B98140',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 8,
    marginBottom: 14,
  },
  marginText: {
    fontSize: 13,
    color: '#CBD5E1',
  },
  saveBtn: {
    backgroundColor: '#6366F1',
    borderRadius: 16,
    height: 54,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
    elevation: 6,
    ...(Platform.OS === 'web'
      ? { boxShadow: '0px 6px 16px rgba(99, 102, 241, 0.35)' }
      : {
          shadowColor: '#6366F1',
          shadowOpacity: 0.3,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 6 },
        }),
  },
  saveBtnText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '800',
  },
});

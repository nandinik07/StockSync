import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  Alert,
  TextInput,
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StatusBar,
  Platform,
} from 'react-native';
import { useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';

import {
  setupDB,
  getAllItems,
  addItem,
  updateItem,
  updateQuantity,
  deleteItem,
  getItemByBarcode,
  seedSampleData,
} from './src/components/database/db';

import MetricCard from './src/components/MetricCard';
import ItemCard from './src/components/ItemCard';
import ProductModal from './src/components/ProductModal';
import ProductDetailModal from './src/components/ProductDetailModal';
import ExportImportModal from './src/components/ExportImportModal';
import ScannerOverlay from './src/components/ScannerOverlay';

const CATEGORIES = ['All', '⚠️ Low Stock', '🚫 Out of Stock', 'Electronics', 'Groceries', 'Apparel', 'Office', 'Hardware', 'General'];

export default function App() {
  const [permission, requestPermission] = useCameraPermissions();
  const [items, setItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('newest'); // newest, name, quantity, price

  // Modal States
  const [productModalVisible, setProductModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [inspectingItem, setInspectingItem] = useState(null);

  const [exportModalVisible, setExportModalVisible] = useState(false);
  const [scannerVisible, setScannerVisible] = useState(false);

  // Toast message
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    initApp();
  }, []);

  useEffect(() => {
    filterAndSortItems();
  }, [items, searchQuery, selectedCategory, sortBy]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const initApp = async () => {
    setLoading(true);
    try {
      await setupDB();
      await fetchInventory();
    } catch (err) {
      console.error('Initialization error:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchInventory = async () => {
    try {
      const data = await getAllItems();
      setItems(data);
    } catch (err) {
      console.error('Fetch inventory error:', err);
    }
  };

  const filterAndSortItems = () => {
    let result = [...items];

    // Category & Stock filter
    if (selectedCategory === '⚠️ Low Stock') {
      result = result.filter((i) => i.quantity > 0 && i.quantity <= (i.min_quantity || 5));
    } else if (selectedCategory === '🚫 Out of Stock') {
      result = result.filter((i) => i.quantity <= 0);
    } else if (selectedCategory !== 'All') {
      result = result.filter((i) => i.category === selectedCategory);
    }

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (i) =>
          (i.name && i.name.toLowerCase().includes(q)) ||
          (i.barcode && i.barcode.toLowerCase().includes(q)) ||
          (i.category && i.category.toLowerCase().includes(q)) ||
          (i.location && i.location.toLowerCase().includes(q))
      );
    }

    // Sorting logic
    if (sortBy === 'name') {
      result.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'quantity') {
      result.sort((a, b) => b.quantity - a.quantity);
    } else if (sortBy === 'price') {
      result.sort((a, b) => (b.selling_price || 0) - (a.selling_price || 0));
    } else {
      // newest
      result.sort((a, b) => (b.id || 0) - (a.id || 0));
    }

    setFilteredItems(result);
  };

  // Adjust stock quantity (+1 or -1 or custom)
  const handleAdjustQty = async (item, delta) => {
    try {
      await updateQuantity(item.id, delta, false);
      await fetchInventory();
      
      // Update inspecting item if open
      if (inspectingItem && inspectingItem.id === item.id) {
        setInspectingItem((prev) => ({
          ...prev,
          quantity: Math.max(0, prev.quantity + delta),
        }));
      }

      showToast(`Stock updated: ${item.name} (${delta > 0 ? '+' + delta : delta})`);
    } catch (err) {
      Alert.alert('Update failed', err.message);
    }
  };

  // Add / Edit Product Save handler
  const handleSaveProduct = async (productData) => {
    try {
      if (productData.id) {
        await updateItem(productData.id, productData);
        showToast(`Updated "${productData.name}"`);
      } else {
        await addItem(productData);
        showToast(`Added "${productData.name}" to inventory`);
      }
      await fetchInventory();
    } catch (err) {
      Alert.alert('Save Failed', err.message);
    }
  };

  // Delete Product handler
  const handleDeleteProduct = async (item) => {
    try {
      await deleteItem(item.id);
      await fetchInventory();
      showToast(`Deleted "${item.name}"`);
    } catch (err) {
      Alert.alert('Delete Failed', err.message);
    }
  };

  // Barcode Scanner Result Handler
  const handleScanResult = async (barcode) => {
    setScannerVisible(false);
    
    // Check if barcode already exists
    const existing = await getItemByBarcode(barcode);
    if (existing) {
      // Prompt to increment quantity or view details
      Alert.alert(
        'Product Found!',
        `"${existing.name}" is already in your stock.\nCurrent quantity: ${existing.quantity}`,
        [
          {
            text: 'View Item',
            onPress: () => {
              setInspectingItem(existing);
              setDetailModalVisible(true);
            },
          },
          {
            text: '+1 Quick Restock',
            onPress: async () => {
              await handleAdjustQty(existing, 1);
            },
          },
          { text: 'Cancel', style: 'cancel' },
        ]
      );
    } else {
      // New product found: pre-fill code in creation modal!
      setEditingItem({ barcode, quantity: 1, min_quantity: 5, category: 'General' });
      setProductModalVisible(true);
      showToast(`Scanned barcode: ${barcode}`);
    }
  };

  // Calculate Metrics
  const totalItems = items.reduce((sum, i) => sum + Number(i.quantity || 0), 0);
  const totalValue = items.reduce((sum, i) => sum + Number(i.quantity || 0) * Number(i.selling_price || 0), 0);
  const lowStockCount = items.filter((i) => i.quantity > 0 && i.quantity <= (i.min_quantity || 5)).length;
  const outOfStockCount = items.filter((i) => i.quantity <= 0).length;

  // Permission Request View
  if (!permission?.granted) {
    return (
      <SafeAreaView style={styles.permissionScreen}>
        <StatusBar barStyle="light-content" backgroundColor="#0F172A" />
        <View style={styles.permissionCard}>
          <View style={styles.permissionIconCircle}>
            <Ionicons name="camera-outline" size={48} color="#6366F1" />
          </View>
          <Text style={styles.permissionTitle}>Camera Access Required</Text>
          <Text style={styles.permissionSubtitle}>
            StockSync uses your camera to instantly scan barcodes and QR codes for seamless inventory tracking.
          </Text>
          <TouchableOpacity style={styles.permissionBtn} onPress={requestPermission}>
            <Ionicons name="checkmark-circle-outline" size={20} color="white" />
            <Text style={styles.permissionBtnText}>Enable Camera Permission</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0F172A" />

      {/* Header Bar */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.brandRow}>
            <View style={styles.logoBadge}>
              <Ionicons name="cube-outline" size={22} color="#6366F1" />
            </View>
            <View>
              <Text style={styles.brandTitle}>StockSync PRO</Text>
              <Text style={styles.brandSubtitle}>{items.length} Unique Products</Text>
            </View>
          </View>

          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.headerIconBtn}
              onPress={() => setExportModalVisible(true)}
            >
              <Ionicons name="cloud-download-outline" size={20} color="#F8FAFC" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.headerIconBtnPrimary}
              onPress={() => {
                setEditingItem(null);
                setProductModalVisible(true);
              }}
            >
              <Ionicons name="add" size={22} color="white" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Live Search Bar */}
        <View style={styles.searchRow}>
          <Ionicons name="search" size={18} color="#64748B" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by name, barcode, location..."
            placeholderTextColor="#64748B"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color="#64748B" />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Toast Notification Banner */}
      {toastMessage ? (
        <View style={styles.toastBanner}>
          <Ionicons name="information-circle-outline" size={18} color="#10B981" />
          <Text style={styles.toastText}>{toastMessage}</Text>
        </View>
      ) : null}

      {/* Loading Spinner or Main Content */}
      {loading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#6366F1" />
          <Text style={styles.loaderText}>Syncing inventory database...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredItems}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View>
              {/* Dashboard Metrics Row */}
              <View style={styles.metricsGrid}>
                <MetricCard
                  title="Total Value"
                  value={`$${totalValue.toFixed(2)}`}
                  subtitle={`${totalItems} total units`}
                  icon="cash-outline"
                  iconColor="#10B981"
                />
                <MetricCard
                  title="Low Stock"
                  value={lowStockCount}
                  subtitle={lowStockCount > 0 ? "Requires restock" : "All optimal"}
                  icon="warning-outline"
                  iconColor="#F59E0B"
                  onPress={() => setSelectedCategory('⚠️ Low Stock')}
                />
              </View>

              <View style={styles.metricsGrid}>
                <MetricCard
                  title="Out of Stock"
                  value={outOfStockCount}
                  subtitle={outOfStockCount > 0 ? "Action needed" : "0 empty slots"}
                  icon="close-circle-outline"
                  iconColor="#EF4444"
                  onPress={() => setSelectedCategory('🚫 Out of Stock')}
                />
                <MetricCard
                  title="All Products"
                  value={items.length}
                  subtitle="In catalog"
                  icon="cube-outline"
                  iconColor="#6366F1"
                  onPress={() => setSelectedCategory('All')}
                />
              </View>

              {/* Category Filter Pills & Sort Row */}
              <View style={styles.filterSection}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
                  {CATEGORIES.map((cat) => (
                    <TouchableOpacity
                      key={cat}
                      style={[
                        styles.filterPill,
                        selectedCategory === cat && styles.filterPillActive,
                      ]}
                      onPress={() => setSelectedCategory(cat)}
                    >
                      <Text style={[
                        styles.filterPillText,
                        selectedCategory === cat && styles.filterPillTextActive,
                      ]}>
                        {cat}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>

                {/* Sort Bar */}
                <View style={styles.sortRow}>
                  <Text style={styles.sortLabel}>Sorted by:</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {[
                      { key: 'newest', label: 'Newest' },
                      { key: 'name', label: 'Name A-Z' },
                      { key: 'quantity', label: 'Qty High-Low' },
                      { key: 'price', label: 'Price High-Low' },
                    ].map((sortOption) => (
                      <TouchableOpacity
                        key={sortOption.key}
                        style={[styles.sortChip, sortBy === sortOption.key && styles.sortChipActive]}
                        onPress={() => setSortBy(sortOption.key)}
                      >
                        <Text style={[styles.sortChipText, sortBy === sortOption.key && styles.sortChipTextActive]}>
                          {sortOption.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              </View>
            </View>
          }
          renderItem={({ item }) => (
            <ItemCard
              item={item}
              onSelect={(selected) => {
                setInspectingItem(selected);
                setDetailModalVisible(true);
              }}
              onAdjustQty={handleAdjustQty}
              onDelete={handleDeleteProduct}
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyCard}>
              <View style={styles.emptyIconCircle}>
                <Ionicons name="search-outline" size={42} color="#64748B" />
              </View>
              <Text style={styles.emptyTitle}>No matching inventory</Text>
              <Text style={styles.emptySubtitle}>
                {searchQuery || selectedCategory !== 'All'
                  ? 'Try clearing your search filters or category selections.'
                  : 'Start tracking stock by scanning a barcode or loading demo products.'}
              </Text>

              <View style={styles.emptyActions}>
                <TouchableOpacity
                  style={styles.emptyActionBtn}
                  onPress={async () => {
                    await seedSampleData();
                    await fetchInventory();
                    showToast('Demo products loaded!');
                  }}
                >
                  <Ionicons name="sparkles" size={18} color="#F59E0B" />
                  <Text style={styles.emptyActionBtnText}>Populate Demo Products</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.emptyActionBtn, { backgroundColor: '#6366F1' }]}
                  onPress={() => {
                    setEditingItem(null);
                    setProductModalVisible(true);
                  }}
                >
                  <Ionicons name="add-circle-outline" size={18} color="white" />
                  <Text style={[styles.emptyActionBtnText, { color: 'white' }]}>Add First Product</Text>
                </TouchableOpacity>
              </View>
            </View>
          }
        />
      )}

      {/* Floating Camera Barcode Scanner Action Button */}
      <TouchableOpacity
        style={styles.fabScanner}
        activeOpacity={0.85}
        onPress={() => setScannerVisible(true)}
      >
        <Ionicons name="barcode-outline" size={26} color="white" />
        <Text style={styles.fabText}>SCAN BARCODE</Text>
      </TouchableOpacity>

      {/* Modals */}
      <ProductModal
        visible={productModalVisible}
        initialData={editingItem}
        onClose={() => {
          setProductModalVisible(false);
          setEditingItem(null);
        }}
        onSave={handleSaveProduct}
        onScanTrigger={() => {
          setProductModalVisible(false);
          setScannerVisible(true);
        }}
      />

      <ProductDetailModal
        visible={detailModalVisible}
        item={inspectingItem}
        onClose={() => {
          setDetailModalVisible(false);
          setInspectingItem(null);
        }}
        onEdit={(itemToEdit) => {
          setEditingItem(itemToEdit);
          setProductModalVisible(true);
        }}
        onAdjustQty={handleAdjustQty}
        onDelete={handleDeleteProduct}
      />

      <ExportImportModal
        visible={exportModalVisible}
        items={items}
        onClose={() => setExportModalVisible(false)}
        onRefreshData={fetchInventory}
      />

      <ScannerOverlay
        visible={scannerVisible}
        onClose={() => setScannerVisible(false)}
        onScanResult={handleScanResult}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  header: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? 36 : 10,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#6366F120',
    borderWidth: 1,
    borderColor: '#6366F150',
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#F8FAFC',
    letterSpacing: 0.5,
  },
  brandSubtitle: {
    fontSize: 12,
    color: '#94A3B8',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerIconBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#334155',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerIconBtnPrimary: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#6366F1',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6366F1',
    shadowOpacity: 0.4,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 10,
    borderWidth: 1,
    borderColor: '#334155',
  },
  searchInput: {
    flex: 1,
    color: '#F8FAFC',
    fontSize: 14,
  },
  toastBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#10B98120',
    borderColor: '#10B98150',
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginHorizontal: 16,
    marginTop: 10,
    borderRadius: 12,
  },
  toastText: {
    color: '#10B981',
    fontWeight: '700',
    fontSize: 13,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loaderText: {
    color: '#94A3B8',
    marginTop: 14,
    fontSize: 14,
  },
  listContent: {
    paddingBottom: 110,
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginHorizontal: 16,
    marginTop: 12,
  },
  filterSection: {
    marginTop: 16,
    marginBottom: 8,
  },
  categoryScroll: {
    paddingLeft: 16,
  },
  filterPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#1E293B',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  filterPillActive: {
    backgroundColor: '#6366F1',
    borderColor: '#6366F1',
  },
  filterPillText: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '700',
  },
  filterPillTextActive: {
    color: 'white',
  },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: 12,
    gap: 8,
  },
  sortLabel: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '700',
  },
  sortChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: '#1E293B',
    marginRight: 6,
  },
  sortChipActive: {
    backgroundColor: '#334155',
    borderColor: '#6366F1',
    borderWidth: 1,
  },
  sortChipText: {
    fontSize: 11,
    color: '#94A3B8',
  },
  sortChipTextActive: {
    color: '#38BDF8',
    fontWeight: '700',
  },
  emptyCard: {
    backgroundColor: '#1E293B',
    borderRadius: 24,
    padding: 30,
    marginHorizontal: 16,
    marginTop: 30,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  emptyIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 20,
  },
  emptyActions: {
    marginTop: 20,
    gap: 10,
    width: '100%',
  },
  emptyActionBtn: {
    backgroundColor: '#F59E0B20',
    borderColor: '#F59E0B50',
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  emptyActionBtnText: {
    color: '#F59E0B',
    fontWeight: '800',
    fontSize: 14,
  },
  fabScanner: {
    position: 'absolute',
    bottom: 24,
    alignSelf: 'center',
    backgroundColor: '#6366F1',
    paddingHorizontal: 24,
    height: 56,
    borderRadius: 28,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    elevation: 8,
    shadowColor: '#6366F1',
    shadowOpacity: 0.4,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
  },
  fabText: {
    color: 'white',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  permissionScreen: {
    flex: 1,
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    padding: 24,
  },
  permissionCard: {
    backgroundColor: '#1E293B',
    borderRadius: 28,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  permissionIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#6366F120',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  permissionTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#F8FAFC',
    textAlign: 'center',
  },
  permissionSubtitle: {
    fontSize: 14,
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 22,
  },
  permissionBtn: {
    backgroundColor: '#6366F1',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 24,
    width: '100%',
    justifyContent: 'center',
  },
  permissionBtnText: {
    color: 'white',
    fontSize: 15,
    fontWeight: '800',
  },
});
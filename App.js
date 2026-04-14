import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  Alert,
  TextInput,
  Modal,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import {
  setupDB,
  addItem,
  getAllItems,
  updateQuantity,
  deleteItem,
} from './src/components/database/db';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

const formatCurrency = (value) => {
  return `$${Number(value || 0).toFixed(2)}`;
};

export default function App() {
  const [permission, requestPermission] = useCameraPermissions();
  const [items, setItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [scanning, setScanning] = useState(false);
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [manualModal, setManualModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newBarcode, setNewBarcode] = useState('');
  const [newQuantity, setNewQuantity] = useState('1');
  const [newPrice, setNewPrice] = useState('0.00');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    initializeApp();
  }, []);

  useEffect(() => {
    filterItems(searchQuery);
  }, [items, searchQuery]);

  const initializeApp = async () => {
    setInitializing(true);
    try {
      await setupDB();
      await loadInventory();
    } catch (error) {
      console.error(error);
      Alert.alert('Initialization failed', error.message || 'Please restart the app.');
    } finally {
      setInitializing(false);
    }
  };

  const loadInventory = async () => {
    try {
      const data = await getAllItems();
      setItems(data);
    } catch (error) {
      console.error(error);
      Alert.alert('Load failed', error.message || 'Unable to fetch inventory.');
    }
  };

  const filterItems = (query) => {
    if (!query.trim()) {
      setFilteredItems(items);
      return;
    }

    const lowerQuery = query.trim().toLowerCase();
    setFilteredItems(
      items.filter(
        (item) =>
          item.name.toLowerCase().includes(lowerQuery) ||
          item.barcode.toLowerCase().includes(lowerQuery)
      )
    );
  };

  const handleScan = async ({ data }) => {
    if (!data) return;
    setScanning(false);
    setLoading(true);

    try {
      const productName = `Product ${items.length + 1}`;
      await addItem(productName, data, 1, 0.0);
      await loadInventory();
      Alert.alert('Item added', `${productName} was added to inventory.`);
    } catch (error) {
      console.error(error);
      Alert.alert('Scan failed', error.message || 'Unable to add scanned item.');
    } finally {
      setLoading(false);
    }
  };

  const handleManualAdd = async () => {
    if (!newName.trim() || !newBarcode.trim()) {
      Alert.alert('Missing fields', 'Please enter both name and barcode.');
      return;
    }

    setActionLoading(true);
    try {
      await addItem(
        newName.trim(),
        newBarcode.trim(),
        Number(newQuantity) || 1,
        Number(newPrice) || 0.0
      );
      setManualModal(false);
      setNewName('');
      setNewBarcode('');
      setNewQuantity('1');
      setNewPrice('0.00');
      await loadInventory();
      Alert.alert('Success', 'New item added successfully.');
    } catch (error) {
      console.error(error);
      Alert.alert('Add failed', error.message || 'Unable to add item.');
    } finally {
      setActionLoading(false);
    }
  };

  const adjustQuantity = async (item, delta) => {
    const nextQuantity = Math.max(0, item.quantity + delta);
    try {
      await updateQuantity(item.id, nextQuantity);
      await loadInventory();
    } catch (error) {
      console.error(error);
      Alert.alert('Update failed', 'Unable to update quantity.');
    }
  };

  const confirmDelete = (item) => {
    Alert.alert(
      'Delete item',
      `Remove ${item.name} from inventory?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteItem(item.id);
              await loadInventory();
            } catch (error) {
              console.error(error);
              Alert.alert('Delete failed', 'Unable to remove item.');
            }
          },
        },
      ],
      { cancelable: true }
    );
  };

  if (!permission?.granted) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centered}>
          <Text style={styles.permissionTitle}>Camera permission required</Text>
          <Text style={styles.permissionSubtitle}>
            Please grant access so StockSync can scan inventory items.
          </Text>
          <TouchableOpacity style={styles.btn} onPress={requestPermission}>
            <Text style={styles.btnText}>Grant Permission</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerText}>StockSync</Text>
          <Text style={styles.headerSubtext}>
            Manage inventory with crisp cards and fast scanning.
          </Text>
        </View>

        {initializing && (
          <View style={styles.initialLoadingBanner}>
            <ActivityIndicator size="small" color="white" />
            <Text style={styles.initialLoadingText}>Loading inventory...</Text>
          </View>
        )}

        {scanning ? (
          <View style={styles.cameraWrapper}>
            <CameraView
              style={StyleSheet.absoluteFillObject}
              onBarcodeScanned={handleScan}
              onCameraReady={() => setLoading(false)}
            />
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => setScanning(false)}
            >
              <Ionicons name="close-circle" size={52} color="white" />
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <View style={styles.actionBar}>
              <View style={styles.searchBox}>
                <Ionicons name="search" size={20} color="#405978" />
                <TextInput
                  placeholder="Search item or barcode"
                  placeholderTextColor="#8A9DB3"
                  style={styles.searchInput}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                />
              </View>

              <TouchableOpacity
                style={styles.addButton}
                onPress={() => setManualModal(true)}
                activeOpacity={0.8}
              >
                <Ionicons name="add" size={22} color="white" />
              </TouchableOpacity>
            </View>

            <View style={styles.summaryRow}>
              <View style={styles.metricCard}>
                <Text style={styles.metricLabel}>Items</Text>
                <Text style={styles.metricValue}>{items.length}</Text>
              </View>
              <View style={styles.metricCard}>
                <Text style={styles.metricLabel}>Low Stock</Text>
                <Text style={styles.metricValue}>{items.filter((item) => item.quantity < 5).length}</Text>
              </View>
              <View style={styles.metricCard}>
                <Text style={styles.metricLabel}>Value</Text>
                <Text style={styles.metricValue}>{formatCurrency(items.reduce((sum, item) => sum + item.quantity * Number(item.price || 0), 0))}</Text>
              </View>
            </View>

            <FlatList
              contentContainerStyle={styles.listContent}
              data={filteredItems}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <View style={styles.itemCard}>
                  <View style={styles.itemInfo}>
                    <Text style={styles.itemName}>{item.name}</Text>
                    <Text style={styles.itemBarcode}>SN: {item.barcode}</Text>
                    <Text style={styles.itemPrice}>{formatCurrency(item.price)}</Text>
                  </View>

                  <View style={styles.itemActions}>
                    <View style={[styles.qtyBadge, item.quantity < 5 && styles.qtyBadgeLow]}>
                      <Text style={[styles.qtyText, item.quantity < 5 && styles.qtyTextLow]}>
                        Qty: {item.quantity}
                      </Text>
                    </View>

                    <View style={styles.inlineButtons}>
                      <TouchableOpacity onPress={() => adjustQuantity(item, 1)} style={styles.adjustBtn}>
                        <Ionicons name="add" size={18} color="#1A4CEB" />
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => adjustQuantity(item, -1)} style={styles.adjustBtn}>
                        <Ionicons name="remove" size={18} color="#1A4CEB" />
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => confirmDelete(item)} style={styles.deleteBtn}>
                        <Ionicons name="trash" size={18} color="white" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              )}
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <Ionicons name="cube-outline" size={92} color="#BEC6D3" />
                  <Text style={styles.emptyTitle}>No inventory yet</Text>
                  <Text style={styles.emptySubtitle}>
                    Press scan or add a product to start tracking your stock.
                  </Text>
                </View>
              }
            />

            <TouchableOpacity
              style={styles.fab}
              activeOpacity={0.85}
              onPress={() => setScanning(true)}
            >
              <Ionicons name="barcode-outline" size={26} color="white" />
              <Text style={styles.fabText}>SCAN ITEM</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      <Modal visible={manualModal} animationType="slide" transparent>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Product</Text>
              <TouchableOpacity onPress={() => setManualModal(false)}>
                <Ionicons name="close" size={24} color="#24395A" />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Product name"
              value={newName}
              onChangeText={setNewName}
              placeholderTextColor="#9AA5B4"
            />
            <TextInput
              style={styles.input}
              placeholder="Barcode / SKU"
              value={newBarcode}
              onChangeText={setNewBarcode}
              placeholderTextColor="#9AA5B4"
            />
            <View style={styles.rowInputs}>
              <TextInput
                style={[styles.input, styles.halfInput]}
                placeholder="Quantity"
                value={newQuantity}
                onChangeText={setNewQuantity}
                keyboardType="number-pad"
                placeholderTextColor="#9AA5B4"
              />
              <TextInput
                style={[styles.input, styles.halfInput]}
                placeholder="Price"
                value={newPrice}
                onChangeText={setNewPrice}
                keyboardType="decimal-pad"
                placeholderTextColor="#9AA5B4"
              />
            </View>

            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleManualAdd}
              activeOpacity={0.8}
            >
              {actionLoading ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <Text style={styles.saveButtonText}>Save Product</Text>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F8F9FA' },
  container: { flex: 1, backgroundColor: '#F8F9FA' },

  header: {
    paddingTop: 50,
    paddingBottom: 22,
    backgroundColor: '#0F2747',
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
  },

  headerText: {
    color: 'white',
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: 1,
  },

  headerSubtext: {
    color: '#D7E4F4',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
    maxWidth: '85%',
  },

  initialLoadingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2067FF',
    paddingVertical: 10,
    marginHorizontal: 16,
    borderRadius: 16,
    marginTop: 16,
  },

  initialLoadingText: {
    color: 'white',
    marginLeft: 10,
    fontSize: 14,
    fontWeight: '600',
  },

  actionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 18,
  },

  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginRight: 12,
    elevation: 3,
  },

  searchInput: {
    marginLeft: 10,
    flex: 1,
    color: '#24395A',
    fontSize: 15,
  },

  addButton: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: '#2067FF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
  },

  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginTop: 18,
  },

  metricCard: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 18,
    padding: 16,
    marginRight: 10,
    elevation: 3,
    shadowColor: '#2A3A52',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
  },

  metricLabel: {
    fontSize: 13,
    color: '#6C7A94',
  },

  metricValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#152238',
    marginTop: 6,
  },

  summaryCard: {
    marginHorizontal: 16,
    marginTop: -30,
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 18,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },

  summaryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1D2939',
  },

  summaryText: {
    fontSize: 14,
    color: '#556680',
    marginTop: 6,
  },

  listContent: {
    paddingBottom: 120,
    paddingTop: 10,
  },

  itemCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 20,
    marginHorizontal: 16,
    marginTop: 14,
    borderRadius: 18,
    elevation: 3,
    shadowColor: '#2A3A52',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },

  itemInfo: {
    flex: 1,
    paddingRight: 10,
  },

  itemName: {
    fontSize: 17,
    fontWeight: '700',
    color: '#152238',
  },

  itemBarcode: {
    fontSize: 13,
    color: '#3C70B1',
    marginTop: 6,
    fontWeight: '600',
  },

  itemPrice: {
    fontSize: 13,
    fontWeight: '600',
    color: '#42526E',
    marginTop: 6,
  },

  itemActions: {
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },

  inlineButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },

  adjustBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#E6EFFD',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },

  deleteBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#ED4956',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },

  qtyBadge: {
    backgroundColor: '#E8F1FF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#8CB3FF',
  },

  qtyBadgeLow: {
    backgroundColor: '#FFF2F2',
    borderColor: '#F08080',
  },

  qtyText: {
    color: '#0E4EA1',
    fontWeight: 'bold',
    fontSize: 13,
  },

  qtyTextLow: {
    color: '#C62828',
  },

  fab: {
    position: 'absolute',
    bottom: 28,
    right: 24,
    backgroundColor: '#2067FF',
    minWidth: 130,
    height: 58,
    borderRadius: 30,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 10,
    shadowColor: '#2067FF',
    shadowOpacity: 0.25,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 12 },
  },

  fabText: {
    color: 'white',
    fontWeight: 'bold',
    marginLeft: 10,
    letterSpacing: 0.5,
  },

  cameraWrapper: {
    flex: 1,
    width: '100%',
    position: 'relative',
  },

  closeBtn: {
    position: 'absolute',
    top: 50,
    alignSelf: 'center',
    zIndex: 10,
  },

  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },

  permissionTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#22304B',
    textAlign: 'center',
  },

  permissionSubtitle: {
    fontSize: 15,
    color: '#5A6C86',
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 22,
  },

  btn: {
    backgroundColor: '#1A4CEB',
    paddingVertical: 14,
    paddingHorizontal: 22,
    borderRadius: 18,
    marginTop: 20,
    elevation: 6,
  },

  btnText: {
    color: 'white',
    fontWeight: '700',
    textAlign: 'center',
  },

  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 80,
    paddingHorizontal: 24,
  },

  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#25314E',
    marginTop: 18,
  },

  emptySubtitle: {
    fontSize: 15,
    color: '#6C7A94',
    marginTop: 10,
    textAlign: 'center',
    lineHeight: 22,
  },

  loaderContainer: {
    marginTop: 36,
    alignItems: 'center',
  },

  loaderText: {
    marginTop: 16,
    fontSize: 15,
    color: '#5E6A85',
  },

  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(20, 34, 56, 0.32)',
  },

  modalContent: {
    backgroundColor: 'white',
    padding: 24,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    minHeight: 360,
  },

  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#172B4D',
  },

  input: {
    backgroundColor: '#F5F8FF',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: '#1D2939',
    marginBottom: 12,
    fontSize: 15,
  },

  rowInputs: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  halfInput: {
    flex: 1,
    marginRight: 12,
  },

  saveButton: {
    backgroundColor: '#2067FF',
    borderRadius: 18,
    height: 54,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    elevation: 8,
  },

  saveButtonText: {
    color: 'white',
    fontWeight: '700',
    fontSize: 16,
  },

  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 39, 71, 0.78)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },

  loadingText: {
    color: 'white',
    marginTop: 12,
    fontSize: 16,
  },
});
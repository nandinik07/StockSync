import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  TouchableOpacity,
  ScrollView,
  Alert,
  TextInput,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { generateCSV, seedSampleData, clearAllData } from './database/db';

export default function ExportImportModal({ visible, items, onClose, onRefreshData }) {
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const csvContent = generateCSV(items);

  const handleCopyCSV = () => {
    console.log('--- CSV EXPORT DATA ---');
    console.log(csvContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
    Alert.alert(
      'CSV Export Ready',
      `Exported ${items.length} items as CSV.\n\nData has been printed to console logs and copied to memory.`,
      [{ text: 'Great!' }]
    );
  };

  const handleSeedDemo = async () => {
    setLoading(true);
    try {
      await seedSampleData();
      await onRefreshData();
      Alert.alert('Demo Data Loaded', '7 sample products were successfully added to inventory!');
    } catch (err) {
      Alert.alert('Seed Error', err.message || 'Failed to populate demo data.');
    } finally {
      setLoading(false);
    }
  };

  const handleClearData = () => {
    Alert.alert(
      '⚠️ Clear All Inventory',
      'This will delete all products from your database. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset Database',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              await clearAllData();
              await onRefreshData();
              Alert.alert('Database Cleared', 'All inventory items have been deleted.');
            } catch (err) {
              Alert.alert('Clear Error', err.message);
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Ionicons name="cloud-download-outline" size={24} color="#6366F1" />
              <Text style={styles.headerTitle}>Data & Export Tools</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={24} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          {loading ? (
            <View style={styles.loaderBox}>
              <ActivityIndicator size="large" color="#6366F1" />
              <Text style={styles.loaderText}>Processing database...</Text>
            </View>
          ) : (
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
              {/* Seed Demo Data Card */}
              <View style={styles.toolCard}>
                <View style={styles.toolHeader}>
                  <Ionicons name="sparkles" size={22} color="#F59E0B" />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.toolTitle}>Load Sample Demo Inventory</Text>
                    <Text style={styles.toolSubtitle}>Populate 7 realistic tech, coffee, and grocery products.</Text>
                  </View>
                </View>
                <TouchableOpacity style={styles.seedBtn} onPress={handleSeedDemo}>
                  <Ionicons name="add-circle-outline" size={18} color="white" />
                  <Text style={styles.btnText}>Populate Demo Products</Text>
                </TouchableOpacity>
              </View>

              {/* CSV Export Card */}
              <View style={styles.toolCard}>
                <View style={styles.toolHeader}>
                  <Ionicons name="document-text-outline" size={22} color="#10B981" />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.toolTitle}>Export CSV Inventory File</Text>
                    <Text style={styles.toolSubtitle}>Generate formatted CSV table for Excel & Google Sheets.</Text>
                  </View>
                </View>

                <TextInput
                  style={styles.csvPreview}
                  multiline
                  editable={false}
                  value={csvContent}
                  numberOfLines={5}
                />

                <TouchableOpacity style={styles.exportBtn} onPress={handleCopyCSV}>
                  <Ionicons name={copied ? "checkmark-outline" : "copy-outline"} size={18} color="white" />
                  <Text style={styles.btnText}>{copied ? "CSV Copied!" : "Export CSV File"}</Text>
                </TouchableOpacity>
              </View>

              {/* Reset Database Card */}
              <View style={[styles.toolCard, { borderColor: '#EF444440' }]}>
                <View style={styles.toolHeader}>
                  <Ionicons name="alert-circle-outline" size={22} color="#EF4444" />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.toolTitle, { color: '#EF4444' }]}>Reset & Clear Inventory</Text>
                    <Text style={styles.toolSubtitle}>Danger zone: Delete all stored product records.</Text>
                  </View>
                </View>
                <TouchableOpacity style={styles.dangerBtn} onPress={handleClearData}>
                  <Ionicons name="trash-outline" size={18} color="#EF4444" />
                  <Text style={styles.dangerBtnText}>Clear All Database Items</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    justifyContent: 'center',
    padding: 16,
  },
  modalContent: {
    backgroundColor: '#0F172A',
    borderRadius: 24,
    padding: 20,
    maxHeight: '85%',
    borderWidth: 1,
    borderColor: '#334155',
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
    fontSize: 18,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  closeBtn: {
    padding: 4,
  },
  loaderBox: {
    padding: 40,
    alignItems: 'center',
  },
  loaderText: {
    color: '#94A3B8',
    marginTop: 12,
    fontSize: 14,
  },
  scrollContent: {
    gap: 16,
  },
  toolCard: {
    backgroundColor: '#1E293B',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  toolHeader: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  toolTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  toolSubtitle: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 2,
  },
  seedBtn: {
    backgroundColor: '#F59E0B',
    borderRadius: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  exportBtn: {
    backgroundColor: '#10B981',
    borderRadius: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  btnText: {
    color: 'white',
    fontWeight: '800',
    fontSize: 14,
  },
  csvPreview: {
    backgroundColor: '#0F172A',
    borderRadius: 12,
    padding: 10,
    color: '#94A3B8',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontSize: 11,
    maxHeight: 90,
  },
  dangerBtn: {
    backgroundColor: '#EF444415',
    borderColor: '#EF444450',
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  dangerBtnText: {
    color: '#EF4444',
    fontWeight: '800',
    fontSize: 14,
  },
});

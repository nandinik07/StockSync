import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import BarcodeGraphic from './BarcodeGraphic';

const formatCurrency = (val) => `$${Number(val || 0).toFixed(2)}`;

export default function ProductDetailModal({ visible, item, onClose, onEdit, onAdjustQty, onDelete }) {
  if (!item) return null;

  const isOutOfStock = item.quantity <= 0;
  const isLowStock = !isOutOfStock && item.quantity <= (item.min_quantity || 5);
  const costNum = Number(item.cost_price) || 0;
  const sellNum = Number(item.selling_price) || 0;
  const profitVal = (sellNum - costNum) * item.quantity;
  const totalValue = sellNum * item.quantity;

  const handleDelete = () => {
    Alert.alert(
      'Confirm Delete',
      `Are you sure you want to permanently delete "${item.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            onDelete(item);
            onClose();
          },
        },
      ]
    );
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <Text style={styles.categoryTag}>{item.category || 'General'}</Text>
              <Text style={styles.titleText} numberOfLines={1}>{item.name}</Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Ionicons name="close" size={24} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            {/* Visual Barcode Graphic Card */}
            <BarcodeGraphic value={item.barcode} />

            {/* Quick Stock Status Card */}
            <View style={[
              styles.stockCard,
              isOutOfStock && styles.stockCardOut,
              isLowStock && styles.stockCardLow,
            ]}>
              <View style={styles.stockInfo}>
                <Text style={styles.stockLabel}>Stock Status</Text>
                <Text style={[
                  styles.stockValue,
                  isOutOfStock && { color: '#EF4444' },
                  isLowStock && { color: '#F59E0B' },
                ]}>
                  {item.quantity} Units in Inventory
                </Text>
                <Text style={styles.minStockText}>
                  Min threshold alert: {item.min_quantity || 5} units
                </Text>
              </View>

              {/* Quick Restock Buttons */}
              <View style={styles.quickRestockCol}>
                <TouchableOpacity
                  style={styles.restockBtn}
                  onPress={() => onAdjustQty(item, 5)}
                >
                  <Text style={styles.restockBtnText}>+5 Stock</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.restockBtn, { backgroundColor: '#6366F1' }]}
                  onPress={() => onAdjustQty(item, 10)}
                >
                  <Text style={styles.restockBtnText}>+10 Stock</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Financial Overview grid */}
            <Text style={styles.sectionHeader}>FINANCIAL BREAKDOWN</Text>
            <View style={styles.gridRow}>
              <View style={styles.gridCard}>
                <Text style={styles.gridLabel}>Selling Price</Text>
                <Text style={[styles.gridValue, { color: '#10B981' }]}>{formatCurrency(item.selling_price)}</Text>
              </View>
              <View style={styles.gridCard}>
                <Text style={styles.gridLabel}>Cost Price</Text>
                <Text style={styles.gridValue}>{formatCurrency(item.cost_price)}</Text>
              </View>
            </View>

            <View style={styles.gridRow}>
              <View style={styles.gridCard}>
                <Text style={styles.gridLabel}>Total Inventory Value</Text>
                <Text style={[styles.gridValue, { color: '#38BDF8' }]}>{formatCurrency(totalValue)}</Text>
              </View>
              <View style={styles.gridCard}>
                <Text style={styles.gridLabel}>Potential Gross Profit</Text>
                <Text style={[styles.gridValue, { color: '#F59E0B' }]}>{formatCurrency(profitVal)}</Text>
              </View>
            </View>

            {/* Meta details (Location, Notes, Timestamps) */}
            <Text style={styles.sectionHeader}>ITEM DETAILS & LOCATION</Text>
            <View style={styles.detailsCard}>
              <View style={styles.detailRow}>
                <Ionicons name="location-outline" size={18} color="#94A3B8" />
                <Text style={styles.detailLabel}>Location:</Text>
                <Text style={styles.detailValue}>{item.location || 'Not specified'}</Text>
              </View>

              <View style={styles.detailRow}>
                <Ionicons name="document-text-outline" size={18} color="#94A3B8" />
                <Text style={styles.detailLabel}>Notes:</Text>
                <Text style={styles.detailValue}>{item.notes || 'None'}</Text>
              </View>

              <View style={styles.detailRow}>
                <Ionicons name="time-outline" size={18} color="#94A3B8" />
                <Text style={styles.detailLabel}>Added:</Text>
                <Text style={styles.detailValue}>
                  {item.created_at ? new Date(item.created_at).toLocaleDateString() : 'N/A'}
                </Text>
              </View>
            </View>
          </ScrollView>

          {/* Action buttons */}
          <View style={styles.footerActions}>
            <TouchableOpacity style={styles.editBtn} onPress={() => { onClose(); onEdit(item); }}>
              <Ionicons name="create-outline" size={20} color="white" />
              <Text style={styles.editBtnText}>Edit Details</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
              <Ionicons name="trash-outline" size={20} color="#EF4444" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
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
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  headerTitleRow: {
    flex: 1,
    paddingRight: 10,
  },
  categoryTag: {
    fontSize: 11,
    fontWeight: '800',
    color: '#6366F1',
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  titleText: {
    fontSize: 22,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  closeBtn: {
    padding: 4,
  },
  scrollContent: {
    paddingBottom: 16,
  },
  stockCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    marginVertical: 12,
    borderWidth: 1,
    borderColor: '#10B98150',
  },
  stockCardLow: {
    borderColor: '#F59E0B70',
    backgroundColor: '#26221A',
  },
  stockCardOut: {
    borderColor: '#EF444470',
    backgroundColor: '#2A1A1E',
  },
  stockInfo: {
    flex: 1,
  },
  stockLabel: {
    fontSize: 12,
    color: '#94A3B8',
  },
  stockValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#10B981',
    marginTop: 2,
  },
  minStockText: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 4,
  },
  quickRestockCol: {
    gap: 6,
  },
  restockBtn: {
    backgroundColor: '#334155',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
  },
  restockBtnText: {
    color: '#F8FAFC',
    fontSize: 12,
    fontWeight: '700',
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.8,
    marginBottom: 10,
    marginTop: 6,
  },
  gridRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  gridCard: {
    flex: 1,
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  gridLabel: {
    fontSize: 11,
    color: '#94A3B8',
  },
  gridValue: {
    fontSize: 16,
    fontWeight: '800',
    color: '#F8FAFC',
    marginTop: 4,
  },
  detailsCard: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#334155',
    gap: 10,
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#94A3B8',
  },
  detailValue: {
    fontSize: 13,
    color: '#F8FAFC',
    flex: 1,
  },
  footerActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  editBtn: {
    flex: 1,
    backgroundColor: '#6366F1',
    borderRadius: 16,
    height: 52,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  editBtnText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '800',
  },
  deleteBtn: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#EF444420',
    borderWidth: 1,
    borderColor: '#EF444450',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

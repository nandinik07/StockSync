import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const CATEGORY_COLORS = {
  Electronics: '#6366F1',
  Groceries: '#10B981',
  Apparel: '#EC4899',
  Office: '#F59E0B',
  Hardware: '#8B5CF6',
  General: '#64748B',
};

const formatCurrency = (val) => `$${Number(val || 0).toFixed(2)}`;

export default function ItemCard({ item, onSelect, onAdjustQty, onDelete }) {
  const isOutOfStock = item.quantity <= 0;
  const isLowStock = !isOutOfStock && item.quantity <= (item.min_quantity || 5);
  const categoryColor = CATEGORY_COLORS[item.category] || CATEGORY_COLORS.General;

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      style={[
        styles.card,
        isOutOfStock && styles.cardOut,
        isLowStock && styles.cardLow,
      ]}
      onPress={() => onSelect(item)}
    >
      <View style={styles.cardHeader}>
        <View style={styles.headerLeft}>
          <View style={[styles.categoryBadge, { backgroundColor: categoryColor + '20', borderColor: categoryColor + '50' }]}>
            <Text style={[styles.categoryText, { color: categoryColor }]}>
              {item.category || 'General'}
            </Text>
          </View>
          {isOutOfStock ? (
            <View style={styles.statusBadgeOut}>
              <Ionicons name="close-circle" size={12} color="#EF4444" />
              <Text style={styles.statusTextOut}>OUT OF STOCK</Text>
            </View>
          ) : isLowStock ? (
            <View style={styles.statusBadgeLow}>
              <Ionicons name="warning" size={12} color="#F59E0B" />
              <Text style={styles.statusTextLow}>LOW STOCK</Text>
            </View>
          ) : null}
        </View>

        <Text style={styles.priceText}>{formatCurrency(item.selling_price)}</Text>
      </View>

      <Text style={styles.titleText} numberOfLines={1}>
        {item.name}
      </Text>

      <View style={styles.barcodeRow}>
        <Ionicons name="barcode-outline" size={15} color="#94A3B8" />
        <Text style={styles.barcodeText} numberOfLines={1}>
          {item.barcode}
        </Text>
        {item.location ? (
          <View style={styles.locationBadge}>
            <Ionicons name="location-outline" size={12} color="#94A3B8" />
            <Text style={styles.locationText}>{item.location}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.footerRow}>
        <View style={styles.qtyContainer}>
          <Text style={styles.qtyLabel}>In Stock</Text>
          <Text style={[
            styles.qtyValue,
            isOutOfStock && { color: '#EF4444' },
            isLowStock && { color: '#F59E0B' }
          ]}>
            {item.quantity} units
          </Text>
        </View>

        <View style={styles.controlsRow}>
          <TouchableOpacity
            style={styles.adjustBtn}
            onPress={(e) => {
              e.stopPropagation();
              onAdjustQty(item, -1);
            }}
          >
            <Ionicons name="remove" size={18} color="#F8FAFC" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.adjustBtn, styles.addBtn]}
            onPress={(e) => {
              e.stopPropagation();
              onAdjustQty(item, 1);
            }}
          >
            <Ionicons name="add" size={18} color="#FFFFFF" />
          </TouchableOpacity>

          {onDelete && (
            <TouchableOpacity
              style={styles.deleteBtn}
              onPress={(e) => {
                e.stopPropagation();
                onDelete(item);
              }}
            >
              <Ionicons name="trash-outline" size={16} color="#EF4444" />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 20,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    borderWidth: 1,
    borderColor: '#334155',
    elevation: 3,
  },
  cardLow: {
    borderColor: '#F59E0B70',
    backgroundColor: '#26221A',
  },
  cardOut: {
    borderColor: '#EF444470',
    backgroundColor: '#2A1A1E',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  categoryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  statusBadgeLow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C720',
    borderColor: '#F59E0B60',
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    gap: 4,
  },
  statusTextLow: {
    color: '#F59E0B',
    fontSize: 10,
    fontWeight: '800',
  },
  statusBadgeOut: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E220',
    borderColor: '#EF444460',
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    gap: 4,
  },
  statusTextOut: {
    color: '#EF4444',
    fontSize: 10,
    fontWeight: '800',
  },
  priceText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#10B981',
  },
  titleText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#F8FAFC',
    marginBottom: 6,
  },
  barcodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  barcodeText: {
    fontSize: 13,
    color: '#94A3B8',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontWeight: '600',
  },
  locationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#0F172A',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginLeft: 6,
  },
  locationText: {
    fontSize: 11,
    color: '#CBD5E1',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#33415550',
  },
  qtyContainer: {
    justifyContent: 'center',
  },
  qtyLabel: {
    fontSize: 11,
    color: '#64748B',
  },
  qtyValue: {
    fontSize: 16,
    fontWeight: '800',
    color: '#38BDF8',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  adjustBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#334155',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addBtn: {
    backgroundColor: '#6366F1',
  },
  deleteBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#EF444415',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EF444430',
  },
});

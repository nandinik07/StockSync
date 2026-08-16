import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function MetricCard({ title, value, subtitle, icon, iconColor, onPress }) {
  return (
    <TouchableOpacity
      activeOpacity={onPress ? 0.85 : 1}
      onPress={onPress}
      style={[styles.card, { borderColor: iconColor + '30' }]}
    >
      <View style={styles.topRow}>
        <View style={[styles.iconWrapper, { backgroundColor: iconColor + '18' }]}>
          <Ionicons name={icon} size={22} color={iconColor} />
        </View>
        {onPress && (
          <Ionicons name="chevron-forward" size={16} color="#64748B" />
        )}
      </View>

      <Text style={styles.valueText} numberOfLines={1}>{value}</Text>
      <Text style={styles.titleText}>{title}</Text>
      {subtitle && <Text style={[styles.subtitleText, { color: iconColor }]}>{subtitle}</Text>}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: '#1E293B',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    elevation: 4,
    ...(Platform.OS === 'web'
      ? { boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.25)' }
      : {
          shadowColor: '#000',
          shadowOpacity: 0.2,
          shadowRadius: 10,
          shadowOffset: { width: 0, height: 4 },
        }),
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  iconWrapper: {
    width: 42,
    height: 42,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  valueText: {
    fontSize: 22,
    fontWeight: '800',
    color: '#F8FAFC',
    letterSpacing: -0.5,
  },
  titleText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#94A3B8',
    marginTop: 4,
  },
  subtitleText: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 6,
  },
});

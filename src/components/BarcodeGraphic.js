import React from 'react';
import { StyleSheet, View, Text, Platform } from 'react-native';

// Generates a visual barcode representation using pure React Native Views
export default function BarcodeGraphic({ value }) {
  if (!value) return null;

  // Simple deterministic pattern generator from string hash
  const generateBarPattern = (str) => {
    const pattern = [2, 1, 3, 1, 1, 2, 4, 1, 2, 2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 4, 1, 2, 1, 3, 2];
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }
    const seed = Math.abs(hash);
    const result = [];
    for (let i = 0; i < 35; i++) {
      const w = ((seed + i * 7) % 4) + 1;
      result.push(w);
    }
    return result;
  };

  const bars = generateBarPattern(String(value));

  return (
    <View style={styles.container}>
      <View style={styles.barcodeBox}>
        {/* Guard bars left */}
        <View style={[styles.bar, { width: 3, backgroundColor: '#000' }]} />
        <View style={[styles.bar, { width: 2, backgroundColor: '#FFF' }]} />
        <View style={[styles.bar, { width: 3, backgroundColor: '#000' }]} />

        {bars.map((width, idx) => (
          <React.Fragment key={idx}>
            <View style={[styles.bar, { width: width, backgroundColor: idx % 2 === 0 ? '#0F172A' : '#FFFFFF' }]} />
          </React.Fragment>
        ))}

        {/* Guard bars right */}
        <View style={[styles.bar, { width: 3, backgroundColor: '#000' }]} />
        <View style={[styles.bar, { width: 2, backgroundColor: '#FFF' }]} />
        <View style={[styles.bar, { width: 3, backgroundColor: '#000' }]} />
      </View>
      <Text style={styles.codeText}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginVertical: 10,
  },
  barcodeBox: {
    flexDirection: 'row',
    height: 54,
    alignItems: 'stretch',
    justifyContent: 'center',
    gap: 1.5,
  },
  bar: {
    height: '100%',
  },
  codeText: {
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
    marginTop: 8,
    letterSpacing: 2,
  },
});

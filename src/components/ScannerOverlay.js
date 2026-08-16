import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Modal,
} from 'react-native';
import { CameraView } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';

export default function ScannerOverlay({ visible, onClose, onScanResult }) {
  const [torch, setTorch] = useState(false);
  const [scannedCode, setScannedCode] = useState(null);

  if (!visible) return null;

  const handleBarcodeScanned = ({ data }) => {
    if (!data || data === scannedCode) return;
    setScannedCode(data);
    onScanResult(data);
    setTimeout(() => setScannedCode(null), 2500);
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.container}>
        <CameraView
          style={StyleSheet.absoluteFillObject}
          enableTorch={torch}
          onBarcodeScanned={scannedCode ? undefined : handleBarcodeScanned}
          barcodeScannerSettings={{
            barcodeTypes: ['qr', 'ean13', 'ean8', 'code128', 'code39', 'upc_a', 'upc_e'],
          }}
        />

        {/* Viewfinder Target Reticle HUD Overlay */}
        <View style={styles.hudContainer}>
          <View style={styles.topHud}>
            <TouchableOpacity style={styles.iconCircle} onPress={onClose}>
              <Ionicons name="close" size={26} color="white" />
            </TouchableOpacity>

            <Text style={styles.scanTitle}>Align Barcode inside frame</Text>

            <TouchableOpacity
              style={[styles.iconCircle, torch && styles.iconCircleActive]}
              onPress={() => setTorch(!torch)}
            >
              <Ionicons name={torch ? "flash" : "flash-outline"} size={22} color={torch ? "#F59E0B" : "white"} />
            </TouchableOpacity>
          </View>

          {/* Center Scanner Frame */}
          <View style={styles.targetFrame}>
            {/* Corner Brackets */}
            <View style={[styles.corner, styles.cornerTL]} />
            <View style={[styles.corner, styles.cornerTR]} />
            <View style={[styles.corner, styles.cornerBL]} />
            <View style={[styles.corner, styles.cornerBR]} />

            {/* Laser Line */}
            <View style={styles.laserLine} />
          </View>

          {/* Feedback Bar */}
          <View style={styles.bottomHud}>
            {scannedCode ? (
              <View style={styles.scannedBadge}>
                <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                <Text style={styles.scannedText}>Scanned: {scannedCode}</Text>
              </View>
            ) : (
              <Text style={styles.instructionText}>Auto-detecting barcode & QR codes...</Text>
            )}
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
  },
  hudContainer: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 40,
  },
  topHud: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 10,
  },
  scanTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  iconCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconCircleActive: {
    backgroundColor: '#F59E0B30',
    borderColor: '#F59E0B',
    borderWidth: 1,
  },
  targetFrame: {
    width: 280,
    height: 200,
    alignSelf: 'center',
    position: 'relative',
    justifyContent: 'center',
  },
  corner: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderColor: '#6366F1',
  },
  cornerTL: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 12,
  },
  cornerTR: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 12,
  },
  cornerBL: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 12,
  },
  cornerBR: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 12,
  },
  laserLine: {
    height: 2,
    backgroundColor: '#EF4444',
    width: '100%',
    shadowColor: '#EF4444',
    shadowOpacity: 1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
  bottomHud: {
    alignItems: 'center',
    marginBottom: 20,
  },
  instructionText: {
    color: '#CBD5E1',
    fontSize: 14,
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  scannedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#10B981',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
  },
  scannedText: {
    color: 'white',
    fontWeight: '800',
    fontSize: 15,
  },
});

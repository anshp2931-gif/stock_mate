import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, Button, Card } from 'react-native-paper';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { productService } from '@/services/api/resourceServices';
import { colors, spacing } from '@/constants/theme';




export default function BarcodeScannerScreen() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [mode, setMode] = useState('scanning');
  const [scannedCode, setScannedCode] = useState(null);
  const [cooldown, setCooldown] = useState(false);

  const { data: product, isLoading } = useQuery({
    queryKey: ['product-barcode', scannedCode],
    queryFn: () => scannedCode ? productService.getByBarcode(scannedCode) : null,
    enabled: !!scannedCode,
    retry: false
  });

  useEffect(() => {
    if (!scannedCode) return;
    if (!isLoading) {
      setMode(product ? 'found' : 'not_found');
    }
  }, [product, isLoading, scannedCode]);

  const handleScan = useCallback(
    ({ data }) => {
      if (cooldown || mode !== 'scanning') return;
      setCooldown(true);
      setScannedCode(data);
      setTimeout(() => setCooldown(false), 2000);
    },
    [cooldown, mode]
  );

  const handleReset = () => {
    setScannedCode(null);
    setMode('scanning');
  };

  if (!permission) return <View style={styles.center}><Text>Requesting permission...</Text></View>;

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.permissionContainer}>
          <Text variant="headlineSmall" style={styles.permissionTitle}>
            Camera Permission Required
          </Text>
          <Text variant="bodyMedium" style={styles.permissionText}>
            StockMate needs camera access to scan barcodes and QR codes.
          </Text>
          <Button mode="contained" onPress={requestPermission} style={styles.permissionButton}>
            Grant Permission
          </Button>
          <Button mode="text" onPress={() => router.back()}>
            Go Back
          </Button>
        </View>
      </SafeAreaView>);

  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Button icon="arrow-left" onPress={() => router.back()}>Back</Button>
        <Text variant="titleMedium" style={styles.headerTitle}>Barcode Scanner</Text>
        <Button onPress={handleReset} disabled={mode === 'scanning'}>Reset</Button>
      </View>

      <View style={styles.cameraContainer}>
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          onBarcodeScanned={mode === 'scanning' ? handleScan : undefined}
          barcodeScannerSettings={{
            barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39', 'qr']
          }} />
        

        {/* Scan overlay */}
        <View style={styles.overlay}>
          <View style={styles.scanFrame}>
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />
          </View>
          <Text style={styles.scanHint}>
            {mode === 'scanning' ? 'Point camera at barcode' : 'Scan complete'}
          </Text>
        </View>
      </View>

      {/* Result panel */}
      {mode !== 'scanning' &&
      <View style={styles.resultPanel}>
          {isLoading && <Text style={styles.resultText}>Looking up product...</Text>}

          {mode === 'found' && product &&
        <Card style={styles.resultCard}>
              <Card.Title title={product.name} subtitle={`SKU: ${product.sku}`} />
              <Card.Content>
                <Text>Stock: {product.currentStock} {product.unit}</Text>
                <Text>Price: ₹{product.sellingPrice.toLocaleString('en-IN')}</Text>
                <Text style={{ color: colors.textSecondary }}>Code: {scannedCode}</Text>
              </Card.Content>
              <Card.Actions>
                <Button onPress={() => router.push(`/(app)/product/${product.id || product._id?.toString()}`)}>
                  View Product
                </Button>
                <Button onPress={handleReset}>Scan Again</Button>
              </Card.Actions>
            </Card>
        }

          {mode === 'not_found' &&
        <Card style={[styles.resultCard, { borderColor: colors.warning }]}>
              <Card.Title title="Product Not Found" />
              <Card.Content>
                <Text>No product found for barcode: {scannedCode}</Text>
              </Card.Content>
              <Card.Actions>
                <Button onPress={() => router.push(`/(app)/product/new?barcode=${scannedCode}`)}>
                  Add Product
                </Button>
                <Button onPress={handleReset}>Scan Again</Button>
              </Card.Actions>
            </Card>
        }
        </View>
      }
    </SafeAreaView>);

}

const CORNER_SIZE = 24;
const CORNER_THICKNESS = 3;
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#000',
    paddingHorizontal: 8
  },
  headerTitle: { color: '#fff' },
  cameraContainer: { flex: 1, position: 'relative' },
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scanFrame: {
    width: 250,
    height: 250,
    position: 'relative'
  },
  corner: {
    position: 'absolute',
    width: CORNER_SIZE,
    height: CORNER_SIZE,
    borderColor: '#fff'
  },
  topLeft: { top: 0, left: 0, borderTopWidth: CORNER_THICKNESS, borderLeftWidth: CORNER_THICKNESS },
  topRight: { top: 0, right: 0, borderTopWidth: CORNER_THICKNESS, borderRightWidth: CORNER_THICKNESS },
  bottomLeft: { bottom: 0, left: 0, borderBottomWidth: CORNER_THICKNESS, borderLeftWidth: CORNER_THICKNESS },
  bottomRight: { bottom: 0, right: 0, borderBottomWidth: CORNER_THICKNESS, borderRightWidth: CORNER_THICKNESS },
  scanHint: { color: '#fff', marginTop: 24, fontSize: 14 },
  resultPanel: { backgroundColor: colors.background, padding: spacing.md },
  resultText: { textAlign: 'center', color: colors.textSecondary, padding: spacing.md },
  resultCard: { borderRadius: 12, elevation: 2 },
  permissionContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.xl },
  permissionTitle: { fontWeight: '700', textAlign: 'center', marginBottom: spacing.md },
  permissionText: { textAlign: 'center', color: colors.textSecondary, marginBottom: spacing.xl },
  permissionButton: { marginBottom: spacing.md, width: '100%' }
});
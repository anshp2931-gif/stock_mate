import React from 'react';
import { View, Text, StyleSheet, Image, ActivityIndicator, Dimensions } from 'react-native';


const { width } = Dimensions.get('window');

export default function SplashScreenView() {
  return (
    <View style={styles.container}>
      {/* Decorative Circles */}
      <View style={styles.glowCircle1} />
      <View style={styles.glowCircle2} />

      <View style={styles.content}>
        {/* App Logo */}
        <View style={styles.logoCard}>
          <Image
            source={require('../../assets/images/logo.png')}
            style={styles.logoImage}
            resizeMode="contain" />
        </View>

        {/* Brand Text */}
        <Text style={styles.appName}>StockMate</Text>
        <View style={styles.taglineBadge}>
          <Text style={styles.tagline}>Smart Inventory & Billing OS</Text>
        </View>

        {/* Loader */}
        <View style={styles.loaderWrap}>
          <ActivityIndicator size="small" color="#ffffff" />
          <Text style={styles.loadingText}>Starting app...</Text>
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>StockMate • v1.0.0</Text>
      </View>
    </View>);

}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a56db',
    justifyContent: 'center',
    alignItems: 'center'
  },
  glowCircle1: {
    position: 'absolute',
    top: -80,
    right: -80,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(255, 255, 255, 0.08)'
  },
  glowCircle2: {
    position: 'absolute',
    bottom: -60,
    left: -60,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(255, 255, 255, 0.06)'
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 24
  },
  logoCard: {
    width: 140,
    height: 140,
    borderRadius: 32,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    elevation: 10,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    overflow: 'hidden',
    padding: 12
  },
  logoImage: {
    width: '100%',
    height: '100%'
  },
  appName: {
    fontSize: 32,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: -0.5
  },
  taglineBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 8
  },
  tagline: {
    fontSize: 13,
    color: '#e0e7ff',
    fontWeight: '600',
    letterSpacing: 0.3
  },
  loaderWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 48,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20
  },
  loadingText: {
    fontSize: 12,
    color: '#ffffff',
    fontWeight: '500'
  },
  footer: {
    position: 'absolute',
    bottom: 32,
    alignItems: 'center'
  },
  footerText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.65)',
    fontWeight: '500',
    letterSpacing: 0.5
  }
});
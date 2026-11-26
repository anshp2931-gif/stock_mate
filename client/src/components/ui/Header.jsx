// ─────────────────────────────────────────────────────────────
// HEADER – Screen header with back button, title, actions
// ─────────────────────────────────────────────────────────────
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet } from




'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, typography, spacing, sizes } from '@/theme';



















export function Header({
  title,
  subtitle,
  showBack = false,
  onBack,
  actions = [],
  style,
  titleAlign = 'left',
  borderless = false
}) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const handleBack = () => {
    if (onBack) {onBack();return;}
    if (router.canGoBack()) router.back();
  };

  return (
    <View
      style={[
      styles.wrapper,
      { paddingTop: insets.top + spacing[2] },
      !borderless && styles.bordered,
      style]
      }>
      
      <View style={styles.row}>
        {/* Left: back button */}
        <View style={styles.left}>
          {showBack &&
          <TouchableOpacity
            onPress={handleBack}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={styles.backBtn}>
            
              <MaterialCommunityIcons
              name="arrow-left"
              size={sizes.iconSize.lg}
              color={colors.text} />
            
            </TouchableOpacity>
          }
        </View>

        {/* Center / left title */}
        <View style={[styles.titleGroup, titleAlign === 'center' && styles.titleCenter]}>
          <Text
            style={[styles.title, titleAlign === 'center' && styles.titleTextCenter]}
            numberOfLines={1}>
            
            {title}
          </Text>
          {subtitle ?
          <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text> :
          null}
        </View>

        {/* Right: action buttons */}
        <View style={styles.right}>
          {actions.map((action, i) =>
          <TouchableOpacity
            key={i}
            onPress={action.onPress}
            style={styles.actionBtn}
            hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
            testID={action.testID}>
            
              <MaterialCommunityIcons
              name={action.icon}
              size={sizes.iconSize.lg}
              color={colors.text} />
            
              {(action.badge ?? 0) > 0 &&
            <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    {(action.badge ?? 0) > 99 ? '99+' : action.badge}
                  </Text>
                </View>
            }
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>);

}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[3]
  },
  bordered: {
    borderBottomWidth: 1,
    borderBottomColor: colors.divider
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: sizes.headerHeight
  },
  left: { width: 44, alignItems: 'flex-start' },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surfaceVariant,
    alignItems: 'center',
    justifyContent: 'center'
  },
  titleGroup: { flex: 1 },
  titleCenter: { alignItems: 'center' },
  title: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
    letterSpacing: typography.letterSpacing.tight
  },
  titleTextCenter: { textAlign: 'center' },
  subtitle: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    marginTop: 1
  },
  right: {
    width: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing[2]
  },
  actionBtn: { position: 'relative' },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.error,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2
  },
  badgeText: {
    fontSize: 9,
    fontWeight: typography.fontWeight.bold,
    color: colors.textInverse
  }
});

export default Header;
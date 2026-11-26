// EmptyState, Loader, ErrorState, SearchBar, Badge, StatCard
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TextInput,
  TouchableOpacity } from


'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, palette, typography, radius, spacing, shadows, sizes } from '@/theme';
import { Button } from './Button';

// ── LOADER ────────────────────────────────────────────────────






export function Loader({ size = 'md', color = colors.primary, fullScreen, label }) {
  const sizeMap = { sm: 'small', md: 'large', lg: 'large' };
  return (
    <View style={[styles.loaderContainer, fullScreen && styles.fullScreen]}>
      <ActivityIndicator size={sizeMap[size]} color={color} />
      {label ? <Text style={styles.loaderLabel}>{label}</Text> : null}
    </View>);

}

// ── SKELETON ──────────────────────────────────────────────────
export function SkeletonBox({
  width, height, borderRadius = radius.md, style
}) {
  return (
    <View
      style={[
      { width: width ?? '100%', height, borderRadius, backgroundColor: palette.gray200 },
      style]
      } />);


}

export function ProductCardSkeleton() {
  return (
    <View style={[styles.skeletonCard, shadows.sm]}>
      <SkeletonBox width={48} height={48} borderRadius={radius.md} />
      <View style={{ flex: 1, gap: spacing[2] }}>
        <SkeletonBox height={14} width="70%" />
        <SkeletonBox height={12} width="40%" />
        <SkeletonBox height={12} width="30%" />
      </View>
    </View>);

}

// ── EMPTY STATE ───────────────────────────────────────────────








export function EmptyState({
  icon = 'inbox-outline',
  title,
  description,
  actionLabel,
  onAction,
  style
}) {
  return (
    <View style={[styles.emptyContainer, style]}>
      <View style={styles.emptyIconCircle}>
        <MaterialCommunityIcons name={icon} size={48} color={colors.textTertiary} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      {description ? <Text style={styles.emptyDesc}>{description}</Text> : null}
      {actionLabel && onAction ?
      <Button
        label={actionLabel}
        onPress={onAction}
        variant="primary"
        size="md"
        style={{ marginTop: spacing[4] }} /> :

      null}
    </View>);

}

// ── ERROR STATE ───────────────────────────────────────────────






export function ErrorState({
  title = 'Something went wrong',
  description = 'An error occurred. Please try again.',
  onRetry,
  style
}) {
  return (
    <View style={[styles.emptyContainer, style]}>
      <View style={[styles.emptyIconCircle, { backgroundColor: colors.errorLight }]}>
        <MaterialCommunityIcons name="alert-circle-outline" size={48} color={colors.error} />
      </View>
      <Text style={[styles.emptyTitle, { color: colors.error }]}>{title}</Text>
      {description ? <Text style={styles.emptyDesc}>{description}</Text> : null}
      {onRetry ?
      <Button
        label="Try Again"
        onPress={onRetry}
        variant="outline"
        size="md"
        icon="refresh"
        style={{ marginTop: spacing[4] }} /> :

      null}
    </View>);

}

// ── SEARCH BAR ────────────────────────────────────────────────








export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Search...',
  onClear,
  style,
  testID
}) {
  return (
    <View style={[styles.searchWrapper, style]}>
      <MaterialCommunityIcons
        name="magnify"
        size={sizes.iconSize.md}
        color={colors.textSecondary}
        style={styles.searchIcon} />
      
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textTertiary}
        style={styles.searchInput}
        returnKeyType="search"
        autoCorrect={false}
        autoCapitalize="none"
        testID={testID} />
      
      {value.length > 0 &&
      <TouchableOpacity
        onPress={() => {onChangeText('');onClear?.();}}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        
          <MaterialCommunityIcons
          name="close-circle"
          size={sizes.iconSize.md}
          color={colors.textTertiary} />
        
        </TouchableOpacity>
      }
    </View>);

}

// ── BADGE ─────────────────────────────────────────────────────






const badgeColors = {
  primary: { bg: colors.primaryBg, text: colors.primary },
  success: { bg: colors.successLight, text: colors.success },
  warning: { bg: colors.warningLight, text: colors.warning },
  error: { bg: colors.errorLight, text: colors.error },
  info: { bg: colors.infoLight, text: colors.info },
  neutral: { bg: colors.surfaceVariant, text: colors.textSecondary }
};
export function Badge({ label, variant = 'neutral', size = 'sm' }) {
  const bc = badgeColors[variant];
  return (
    <View style={[styles.badge, { backgroundColor: bc.bg, paddingVertical: size === 'sm' ? 2 : 4 }]}>
      <Text style={[styles.badgeText, { color: bc.text, fontSize: size === 'sm' ? 10 : 12 }]}>
        {label}
      </Text>
    </View>);

}

// ── STAT CARD ─────────────────────────────────────────────────










export function StatCard({
  title,
  value,
  icon,
  color = colors.primary,
  subtitle,
  trend,
  onPress,
  style
}) {
  const Wrapper = onPress ? TouchableOpacity : View;
  return (
    <Wrapper
      onPress={onPress}
      activeOpacity={0.85}
      style={[styles.statCard, shadows.sm, style]}>
      
      <View style={styles.statRow}>
        <View style={[styles.statIconBg, { backgroundColor: `${color}18` }]}>
          <MaterialCommunityIcons name={icon} size={24} color={color} />
        </View>
        {trend &&
        <View style={styles.trendRow}>
            <MaterialCommunityIcons
            name={trend.isPositive ? 'trending-up' : 'trending-down'}
            size={14}
            color={trend.isPositive ? colors.success : colors.error} />
          
            <Text
            style={[
            styles.trendText,
            { color: trend.isPositive ? colors.success : colors.error }]
            }>
            
              {trend.value}%
            </Text>
          </View>
        }
      </View>
      <Text style={[styles.statValue, { color }]} numberOfLines={1}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
      {subtitle ? <Text style={styles.statSubtitle}>{subtitle}</Text> : null}
    </Wrapper>);

}

// ── DIVIDER ───────────────────────────────────────────────────
export function Divider({ style }) {
  return <View style={[styles.divider, style]} />;
}

// ── STYLES ────────────────────────────────────────────────────
const { gray200 } = colors;

const styles = StyleSheet.create({
  // Loader
  loaderContainer: { alignItems: 'center', justifyContent: 'center', padding: spacing[8] },
  fullScreen: { flex: 1 },
  loaderLabel: {
    marginTop: spacing[3],
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary
  },

  // Skeleton
  skeletonCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing[4],
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    marginBottom: spacing[3]
  },

  // Empty
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing[8] },
  emptyIconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.surfaceVariant,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing[4]
  },
  emptyTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing[2]
  },
  emptyDesc: {
    fontSize: typography.fontSize.base,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 280
  },

  // Search bar
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.full,
    paddingHorizontal: spacing[4],
    height: sizes.inputHeight.md,
    gap: spacing[2]
  },
  searchIcon: {},
  searchInput: {
    flex: 1,
    fontSize: typography.fontSize.base,
    color: colors.text,
    paddingVertical: 0
  },

  // Badge
  badge: {
    alignSelf: 'flex-start',
    borderRadius: radius.full,
    paddingHorizontal: spacing[2]
  },
  badgeText: {
    fontWeight: typography.fontWeight.semibold,
    textTransform: 'uppercase',
    letterSpacing: typography.letterSpacing.wider
  },

  // Stat card
  statCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing[4]
  },
  statRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing[3] },
  statIconBg: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  trendRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  trendText: { fontSize: typography.fontSize.xs, fontWeight: typography.fontWeight.semibold },
  statValue: {
    fontSize: typography.fontSize['3xl'],
    fontWeight: typography.fontWeight.bold,
    letterSpacing: typography.letterSpacing.tight,
    marginBottom: spacing[1]
  },
  statTitle: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    fontWeight: typography.fontWeight.medium
  },
  statSubtitle: {
    fontSize: typography.fontSize.xs,
    color: colors.textTertiary,
    marginTop: 2
  },

  // Divider
  divider: { height: 1, backgroundColor: colors.divider }
});
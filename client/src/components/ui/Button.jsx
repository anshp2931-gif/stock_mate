// ─────────────────────────────────────────────────────────────
// BUTTON – Reusable component
// ─────────────────────────────────────────────────────────────
import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  View } from



'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, typography, radius, spacing, shadows, sizes } from '@/theme';



















const variantStyles = {
  primary: { bg: colors.primary, text: colors.textInverse, border: colors.primary },
  secondary: { bg: colors.secondary, text: colors.textInverse, border: colors.secondary },
  outline: { bg: 'transparent', text: colors.primary, border: colors.primary },
  ghost: { bg: 'transparent', text: colors.primary, border: 'transparent' },
  danger: { bg: colors.error, text: colors.textInverse, border: colors.error },
  success: { bg: colors.success, text: colors.textInverse, border: colors.success }
};

const sizeStyles = {
  sm: { height: sizes.buttonHeight.sm, px: spacing[3], fontSize: typography.fontSize.sm, iconSize: sizes.iconSize.sm },
  md: { height: sizes.buttonHeight.md, px: spacing[5], fontSize: typography.fontSize.base, iconSize: sizes.iconSize.md },
  lg: { height: sizes.buttonHeight.lg, px: spacing[6], fontSize: typography.fontSize.lg, iconSize: sizes.iconSize.lg }
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon,
  iconPosition = 'left',
  fullWidth = false,
  style,
  labelStyle,
  testID
}) {
  const vs = variantStyles[variant];
  const ss = sizeStyles[size];
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.8}
      testID={testID}
      style={[
      styles.base,
      {
        backgroundColor: vs.bg,
        borderColor: vs.border,
        height: ss.height,
        paddingHorizontal: ss.px
      },
      variant === 'outline' && styles.outlined,
      fullWidth && styles.fullWidth,
      isDisabled && styles.disabled,
      ...(Array.isArray(style) ? style : [style]),
      variant === 'primary' && !isDisabled && shadows.primary]
      }>
      
      {loading ?
      <ActivityIndicator size="small" color={vs.text} /> :

      <View style={styles.row}>
          {icon && iconPosition === 'left' &&
        <MaterialCommunityIcons
          name={icon}
          size={ss.iconSize}
          color={vs.text}
          style={styles.iconLeft} />

        }
          <Text
          style={[
          styles.label,
          { color: vs.text, fontSize: ss.fontSize },
          labelStyle]
          }
          numberOfLines={1}>
          
            {label}
          </Text>
          {icon && iconPosition === 'right' &&
        <MaterialCommunityIcons
          name={icon}
          size={ss.iconSize}
          color={vs.text}
          style={styles.iconRight} />

        }
        </View>
      }
    </TouchableOpacity>);

}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.xl,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    alignSelf: 'flex-start'
  },
  outlined: {
    backgroundColor: 'transparent'
  },
  fullWidth: {
    alignSelf: 'stretch'
  },
  disabled: {
    opacity: 0.5
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  label: {
    fontWeight: typography.fontWeight.semibold,
    letterSpacing: typography.letterSpacing.wide
  },
  iconLeft: { marginRight: spacing[2] },
  iconRight: { marginLeft: spacing[2] }
});

export default Button;
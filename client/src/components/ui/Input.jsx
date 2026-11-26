// ─────────────────────────────────────────────────────────────
// INPUT – Reusable text input
// ─────────────────────────────────────────────────────────────
import React, { forwardRef, useState } from 'react';
import {
  View,
  TextInput as RNTextInput,
  Text,
  StyleSheet,
  TouchableOpacity } from



'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, typography, radius, spacing, sizes } from '@/theme';













const sizeMap = {
  sm: { height: sizes.inputHeight.sm, fontSize: typography.fontSize.sm, px: spacing[3] },
  md: { height: sizes.inputHeight.md, fontSize: typography.fontSize.base, px: spacing[4] },
  lg: { height: sizes.inputHeight.lg, fontSize: typography.fontSize.lg, px: spacing[4] }
};

export const Input = forwardRef(function Input(
{
  label,
  error,
  hint,
  leftIcon,
  rightIcon,
  onRightIconPress,
  containerStyle,
  size = 'md',
  required,
  secureTextEntry,
  ...rest
},
ref)
{
  const [focused, setFocused] = useState(false);
  const [secure, setSecure] = useState(secureTextEntry);
  const ss = sizeMap[size];

  const isPassword = secureTextEntry === true;

  const borderColor = error ?
  colors.error :
  focused ?
  colors.borderFocus :
  colors.border;

  return (
    <View style={[styles.container, containerStyle]}>
      {label &&
      <View style={styles.labelRow}>
          <Text style={styles.label}>{label}</Text>
          {required && <Text style={styles.required}> *</Text>}
        </View>
      }

      <View
        style={[
        styles.inputWrapper,
        {
          height: ss.height,
          borderColor,
          backgroundColor: focused ? colors.surface : colors.surface
        },
        error && styles.errorBorder]
        }>
        
        {leftIcon &&
        <MaterialCommunityIcons
          name={leftIcon}
          size={sizes.iconSize.md}
          color={focused ? colors.primary : colors.iconDefault}
          style={styles.leftIcon} />

        }

        <RNTextInput
          ref={ref}
          style={[
          styles.input,
          {
            fontSize: ss.fontSize,
            paddingHorizontal: leftIcon ? spacing[2] : ss.px
          }]
          }
          placeholderTextColor={colors.textTertiary}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          secureTextEntry={isPassword ? secure : false}
          {...rest} />
        

        {isPassword &&
        <TouchableOpacity
          onPress={() => setSecure((s) => !s)}
          style={styles.rightIconBtn}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          
            <MaterialCommunityIcons
            name={secure ? 'eye-off-outline' : 'eye-outline'}
            size={sizes.iconSize.md}
            color={colors.iconDefault} />
          
          </TouchableOpacity>
        }

        {rightIcon && !isPassword &&
        <TouchableOpacity
          onPress={onRightIconPress}
          style={styles.rightIconBtn}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          disabled={!onRightIconPress}>
          
            <MaterialCommunityIcons
            name={rightIcon}
            size={sizes.iconSize.md}
            color={colors.iconDefault} />
          
          </TouchableOpacity>
        }
      </View>

      {error ?
      <View style={styles.errorRow}>
          <MaterialCommunityIcons name="alert-circle" size={12} color={colors.error} />
          <Text style={styles.errorText}>{error}</Text>
        </View> :
      hint ?
      <Text style={styles.hint}>{hint}</Text> :
      null}
    </View>);

});

const styles = StyleSheet.create({
  container: { marginBottom: spacing[4] },
  labelRow: { flexDirection: 'row', marginBottom: spacing[1.5] },
  label: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.text
  },
  required: {
    fontSize: typography.fontSize.sm,
    color: colors.error,
    fontWeight: typography.fontWeight.medium
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing[3],
    overflow: 'hidden'
  },
  errorBorder: {
    borderColor: colors.error
  },
  input: {
    flex: 1,
    color: colors.text,
    paddingVertical: 0,
    height: '100%'
  },
  leftIcon: { marginRight: spacing[2] },
  rightIconBtn: { padding: spacing[1] },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing[1],
    gap: spacing[1]
  },
  errorText: {
    fontSize: typography.fontSize.xs,
    color: colors.error,
    flex: 1
  },
  hint: {
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
    marginTop: spacing[1]
  }
});

export default Input;
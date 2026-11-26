// ─────────────────────────────────────────────────────────────
// CARD – Reusable surface container
// ─────────────────────────────────────────────────────────────
import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { colors, radius, shadows, spacing } from '@/theme';












export function Card({
  children,
  style,
  onPress,
  shadow = 'sm',
  padding = spacing[4],
  borderColor,
  borderWidth,
  testID
}) {
  const cardStyle = [
  styles.card,
  shadows[shadow],
  { padding, borderColor, borderWidth },
  style];


  if (onPress) {
    return (
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.85}
        style={cardStyle}
        testID={testID}>
        
        {children}
      </TouchableOpacity>);

  }

  return (
    <View style={cardStyle} testID={testID}>
      {children}
    </View>);

}

export function CardHeader({ children, style }) {
  return <View style={[styles.header, style]}>{children}</View>;
}

export function CardFooter({ children, style }) {
  return <View style={[styles.footer, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    overflow: 'hidden'
  },
  header: {
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
    paddingBottom: spacing[3],
    marginBottom: spacing[3]
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    paddingTop: spacing[3],
    marginTop: spacing[3]
  }
});

export default Card;
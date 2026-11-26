import { Link } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { Text, Button } from 'react-native-paper';
import { colors, spacing } from '@/constants/theme';

export default function NotFoundScreen() {
  return (
    <View style={styles.container}>
      <Text variant="headlineMedium" style={styles.title}>404</Text>
      <Text variant="bodyLarge" style={styles.text}>This screen doesn't exist.</Text>
      <Link href="/(app)/(tabs)/dashboard" asChild>
        <Button mode="contained" style={styles.button}>Go to Dashboard</Button>
      </Link>
    </View>);

}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  title: { fontWeight: '700', color: colors.primary, marginBottom: spacing.md },
  text: { color: colors.textSecondary, marginBottom: spacing.xl, textAlign: 'center' },
  button: {}
});
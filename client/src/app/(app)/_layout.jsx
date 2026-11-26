import { Stack } from 'expo-router';

export default function AppLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="barcode-scanner" options={{ presentation: 'modal' }} />
      <Stack.Screen name="categories" />
      <Stack.Screen name="suppliers" />
      <Stack.Screen name="purchases" />
      <Stack.Screen name="stock-adjustments" />
      <Stack.Screen name="profile" />
      <Stack.Screen name="settings" />
      <Stack.Screen name="users" />
      <Stack.Screen name="product/[id]" />
      <Stack.Screen name="product/new" />
      <Stack.Screen name="sale/[id]" />
      <Stack.Screen name="sale/new" />
      <Stack.Screen name="purchase/[id]" />
      <Stack.Screen name="purchase/new" />
      <Stack.Screen name="category/new" />
      <Stack.Screen name="supplier/new" />
    </Stack>);

}
import React from 'react';
import { View } from 'react-native';
import { Tabs } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '@/constants/theme';
import SidebarDrawer from '@/components/SidebarDrawer';







function TabIcon({ name, color, size }) {
  return <MaterialCommunityIcons name={name} color={color} size={size} />;
}

export default function TabLayout() {
  return (
    <View style={{ flex: 1 }}>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textSecondary,
          headerShown: false,
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '600',
            marginTop: -2
          },
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            borderTopWidth: 1,
            height: 62,
            paddingBottom: 8,
            paddingTop: 6,
            elevation: 10,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: -2 },
            shadowOpacity: 0.08,
            shadowRadius: 6
          }
        }}>
        
        <Tabs.Screen
          name="dashboard"
          options={{
            title: 'Dashboard',
            tabBarIcon: ({ color, size }) =>
            <TabIcon name="view-dashboard" color={color} size={size} />

          }} />
        
        <Tabs.Screen
          name="products"
          options={{
            title: 'Products',
            tabBarIcon: ({ color, size }) =>
            <TabIcon name="package-variant-closed" color={color} size={size} />

          }} />
        
        <Tabs.Screen
          name="sales"
          options={{
            title: 'Sales',
            tabBarIcon: ({ color, size }) =>
            <TabIcon name="point-of-sale" color={color} size={size} />

          }} />
        

        {/* Secondary tabs hidden from bottom navbar, moved to Sidebar Drawer */}
        <Tabs.Screen
          name="reports"
          options={{
            href: null
          }} />
        
        <Tabs.Screen
          name="more"
          options={{
            href: null
          }} />
        
      </Tabs>

      {/* Global Sidebar Drawer */}
      <SidebarDrawer />
    </View>);

}
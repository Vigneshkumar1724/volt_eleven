import { Tabs } from 'expo-router';
import React from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false, // Hides the native double header
        tabBarActiveTintColor: '#C8102E', // Dream11 Red for active tab
        tabBarInactiveTintColor: '#8E8E93', // Gray for inactive
        tabBarStyle: {
          backgroundColor: '#ffffff', // Clean white background
          borderTopWidth: 1,
          borderTopColor: '#e5e5e5',
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        }
      }}>

      {/* Home Tab */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons name="home-variant" size={28} color={color} />
          ),
        }}
      />

      {/* My Matches Tab */}
      <Tabs.Screen
        name="explore"
        options={{
          title: 'My Contests',
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons name="trophy-variant" size={26} color={color} />
          ),
        }}
      />

      {/* Wallet Tab (Needs its own file later) */}
      <Tabs.Screen
        name="wallet"
        options={{
          title: 'Wallet',
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons name="wallet-outline" size={26} color={color} />
          ),
        }}
      />

    </Tabs>
  );
}

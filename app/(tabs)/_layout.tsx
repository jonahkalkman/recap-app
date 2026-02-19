import { Colors } from "@/constants/colors";
import { Tabs } from "expo-router";
import React from "react";

import { HapticTab } from "@/components/haptic-tab";

import { Calendar, Camera, GearSix, Users } from "phosphor-react-native";

export default function TabLayout() {
  return (
    <Tabs
      safeAreaInsets={{ bottom: 0, top: 0 }}
      screenOptions={{
        tabBarActiveTintColor: Colors.tabBar.activeTint,
        tabBarInactiveTintColor: Colors.tabBar.inactiveTint,
        tabBarShowLabel: false,
        tabBarLabelPosition: "beside-icon",
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarStyle: {
          position: "absolute",
          backgroundColor: Colors.tabBar.background,
          borderTopWidth: 0,
          paddingTop: 14,
          paddingBottom: 14,
          paddingHorizontal: 16,
          marginHorizontal: 40,
          bottom: 24,
          borderRadius: 40,
          height: 80,
          overflow: "hidden",
          // iOS shadow
          shadowColor: Colors.shadow.default,
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.35,
          shadowRadius: 12,
          // Android elevation
          elevation: 12,
        },
        tabBarItemStyle: {
          paddingHorizontal: 4,
          justifyContent: "center",
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Capture",
          tabBarIcon: ({ color, size }) => <Camera size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: "Recap",
          tabBarIcon: ({ color, size }) => (
            <Calendar size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="friends"
        options={{
          title: "Friends",
          tabBarIcon: ({ color, size }) => <Users size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          tabBarIcon: ({ color, size }) => (
            <GearSix size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
